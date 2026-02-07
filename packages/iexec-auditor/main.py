import csv
import json
import os
from datetime import datetime
from hashlib import sha256
from eth_abi import encode
from eth_utils import keccak, to_bytes


REQUIRED_COLUMNS = {"patient_id", "vaccinated_at", "clinic_id"}


def _discover_input_file() -> str:
    env_candidates = [
        os.getenv("IEXEC_INPUT_FILE"),
        os.getenv("IEXEC_DATASET_FILE"),
        os.getenv("IEXEC_INPUT_FILE_1"),
    ]
    for candidate in env_candidates:
        if candidate and os.path.isfile(candidate):
            return candidate

    input_dir = os.getenv("IEXEC_IN") or "/iexec_in"
    if os.path.isdir(input_dir):
        for name in os.listdir(input_dir):
            candidate = os.path.join(input_dir, name)
            if os.path.isfile(candidate) and name.lower().endswith(".csv"):
                return candidate

    raise FileNotFoundError("No CSV input file found")


def _load_project_id() -> int:
    raw = os.getenv("PROJECT_ID")
    if raw:
        return int(raw)

    requester_secret = os.getenv("IEXEC_REQUESTER_SECRET") or os.getenv("REQUESTER_SECRET")
    if requester_secret:
        try:
            payload = json.loads(requester_secret)
            return int(payload.get("projectId", 0))
        except json.JSONDecodeError:
            pass
    return 0


def _hash_file(path: str) -> bytes:
    with open(path, "rb") as handle:
        data = handle.read()
    digest = sha256(data).digest()
    return keccak(digest)


def _validate_rows(path: str):
    with open(path, newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        if not reader.fieldnames:
            raise ValueError("CSV missing header row")
        columns = set(reader.fieldnames)
        missing = REQUIRED_COLUMNS - columns
        if missing:
            raise ValueError(f"CSV missing columns: {sorted(missing)}")

        seen_ids = set()
        valid_unique = 0
        total = 0

        for row in reader:
            total += 1
            patient_id = (row.get("patient_id") or "").strip()
            vaccinated_at = (row.get("vaccinated_at") or "").strip()
            clinic_id = (row.get("clinic_id") or "").strip()

            if not patient_id or not clinic_id:
                continue

            try:
                datetime.fromisoformat(vaccinated_at)
            except ValueError:
                continue

            if patient_id in seen_ids:
                continue

            seen_ids.add(patient_id)
            valid_unique += 1

        return valid_unique, total


def main():
    project_id = _load_project_id()
    input_file = _discover_input_file()
    valid_unique, total = _validate_rows(input_file)
    if total == 0:
        impact_score_bps = 0
    else:
        impact_score_bps = int((valid_unique / total) * 10000)

    data_hash = _hash_file(input_file)

    callback_data = encode(["uint256", "uint256", "bytes32"], [project_id, impact_score_bps, data_hash])

    output_dir = os.getenv("IEXEC_OUT") or "/iexec_out"
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "computed.json")

    with open(output_path, "w", encoding="utf-8") as handle:
        json.dump(
            {
                "callback-data": "0x" + callback_data.hex(),
                "impactScoreBps": impact_score_bps,
                "rows": total,
                "uniqueValid": valid_unique,
                "dataHash": "0x" + data_hash.hex(),
            },
            handle,
        )


if __name__ == "__main__":
    main()

import json
import os
from datetime import datetime, timezone, timedelta
from eth_abi import encode


def _discover_whitelist_file() -> str:
    env_candidates = [
        os.getenv("IEXEC_INPUT_FILE"),
        os.getenv("IEXEC_DATASET_FILE"),
    ]
    for candidate in env_candidates:
        if candidate and os.path.isfile(candidate):
            return candidate

    input_dir = os.getenv("IEXEC_IN") or "/iexec_in"
    if os.path.isdir(input_dir):
        for name in os.listdir(input_dir):
            candidate = os.path.join(input_dir, name)
            if os.path.isfile(candidate):
                return candidate
    raise FileNotFoundError("No whitelist file found")


def _load_investor_address() -> str:
    raw = os.getenv("INVESTOR_ADDRESS")
    if raw:
        return raw.lower()

    requester_secret = os.getenv("IEXEC_REQUESTER_SECRET") or os.getenv("REQUESTER_SECRET")
    if requester_secret:
        try:
            payload = json.loads(requester_secret)
            return str(payload.get("investor", "")).lower()
        except json.JSONDecodeError:
            pass

    input_dir = os.getenv("IEXEC_IN") or "/iexec_in"
    candidate = os.path.join(input_dir, "investor.json")
    if os.path.isfile(candidate):
        with open(candidate, encoding="utf-8") as handle:
            payload = json.load(handle)
            return str(payload.get("investor", "")).lower()

    raise ValueError("Investor address missing")


def _load_whitelist(path: str):
    addresses = set()
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            address = line.strip().lower()
            if address:
                addresses.add(address)
    return addresses


def main():
    investor = _load_investor_address()
    whitelist_file = _discover_whitelist_file()
    whitelist = _load_whitelist(whitelist_file)
    eligible = investor in whitelist

    valid_until = os.getenv("VALID_UNTIL")
    if valid_until:
        expiry = int(valid_until)
    else:
        expiry = int((datetime.now(timezone.utc) + timedelta(days=90)).timestamp())

    callback_data = encode(["address", "uint256", "bool"], [investor, expiry, eligible])

    output_dir = os.getenv("IEXEC_OUT") or "/iexec_out"
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "computed.json")

    with open(output_path, "w", encoding="utf-8") as handle:
        json.dump(
            {
                "callback-data": "0x" + callback_data.hex(),
                "eligible": eligible,
                "validUntil": expiry
            },
            handle,
        )


if __name__ == "__main__":
    main()

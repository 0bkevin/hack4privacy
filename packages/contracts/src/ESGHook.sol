// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IEligibilityRegistryHook {
    function isEligible(address investor) external view returns (bool);
}

struct PoolKey {
    address currency0;
    address currency1;
    uint24 fee;
    int24 tickSpacing;
    address hooks;
}

struct SwapParams {
    bool zeroForOne;
    int256 amountSpecified;
    uint160 sqrtPriceLimitX96;
}

contract ESGHook {
    bytes4 internal constant BEFORE_SWAP_SELECTOR = bytes4(keccak256("beforeSwap(address,(address,address,uint24,int24,address),(bool,int256,uint160),bytes)"));

    address public immutable poolManager;
    IEligibilityRegistryHook public immutable registry;

    constructor(address poolManagerAddress, address registryAddress) {
        poolManager = poolManagerAddress;
        registry = IEligibilityRegistryHook(registryAddress);
    }

    function beforeSwap(
        address sender,
        PoolKey calldata,
        SwapParams calldata,
        bytes calldata hookData
    ) external returns (bytes4) {
        require(msg.sender == poolManager, "NOT_POOL_MANAGER");
        address recipient = abi.decode(hookData, (address));
        require(registry.isEligible(sender), "SENDER_NOT_ELIGIBLE");
        require(registry.isEligible(recipient), "RECIPIENT_NOT_ELIGIBLE");
        return BEFORE_SWAP_SELECTOR;
    }
}

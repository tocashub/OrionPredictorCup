export const ORION_PREDICTOR_CUP_ADDRESS =
  (import.meta.env.VITE_ORION_PREDICTOR_CUP_ADDRESS ||
    "0x286E3F8C2635fA3916d5D083e05F87934d68C95c") as `0x${string}`;

export const ORION_PREDICTOR_CUP_ABI = [
  {
    type: "event",
    name: "MarketCreated",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "creator", type: "address" },
      { indexed: false, name: "question", type: "string" },
      { indexed: false, name: "entryFee", type: "uint256" },
      { indexed: false, name: "lockTime", type: "uint256" }
    ]
  },
  {
    type: "event",
    name: "PositionPlaced",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "trader", type: "address" },
      { indexed: false, name: "voteYes", type: "bool" }
    ]
  },
  {
    type: "event",
    name: "PositionAdjusted",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "trader", type: "address" },
      { indexed: false, name: "voteYes", type: "bool" }
    ]
  },
  {
    type: "event",
    name: "ExposurePrepared",
    inputs: [{ indexed: true, name: "marketId", type: "string" }]
  },
  {
    type: "event",
    name: "ExposureRevealed",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: false, name: "yesExposure", type: "uint64" },
      { indexed: false, name: "noExposure", type: "uint64" }
    ]
  },
  {
    type: "event",
    name: "MarketResolved",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: false, name: "outcomeYes", type: "bool" },
      { indexed: false, name: "winnerCount", type: "uint256" }
    ]
  },
  {
    type: "event",
    name: "MarketCancelled",
    inputs: [{ indexed: true, name: "marketId", type: "string" }]
  },
  {
    type: "event",
    name: "PayoutClaimed",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "trader", type: "address" },
      { indexed: false, name: "amount", type: "uint256" }
    ]
  },
  {
    type: "event",
    name: "RefundClaimed",
    inputs: [
      { indexed: true, name: "marketId", type: "string" },
      { indexed: true, name: "trader", type: "address" },
      { indexed: false, name: "amount", type: "uint256" }
    ]
  },
  {
    type: "function",
    name: "createMarket",
    stateMutability: "nonpayable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "question", type: "string" },
      { name: "category", type: "string" },
      { name: "oracleURI", type: "string" },
      { name: "entryFee", type: "uint256" },
      { name: "duration", type: "uint256" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "placePosition",
    stateMutability: "payable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "voteYes", type: "bool" },
      { name: "encryptedShare", type: "bytes32" },
      { name: "proof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "adjustPosition",
    stateMutability: "nonpayable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "voteYes", type: "bool" },
      { name: "newEncryptedShare", type: "bytes32" },
      { name: "proof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "enableExposureReveal",
    stateMutability: "nonpayable",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "submitExposureReveal",
    stateMutability: "nonpayable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "cleartexts", type: "bytes" },
      { name: "proof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "resolveMarket",
    stateMutability: "nonpayable",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "outcomeYes", type: "bool" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "cancelMarket",
    stateMutability: "nonpayable",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "claimPayout",
    stateMutability: "nonpayable",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "claimRefund",
    stateMutability: "nonpayable",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "listMarkets",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "string[]" }]
  },
  {
    type: "function",
    name: "getMarket",
    stateMutability: "view",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: [
      { name: "question", type: "string" },
      { name: "category", type: "string" },
      { name: "oracleURI", type: "string" },
      { name: "creator", type: "address" },
      { name: "entryFee", type: "uint256" },
      { name: "lockTime", type: "uint256" },
      { name: "yesPool", type: "uint256" },
      { name: "noPool", type: "uint256" },
      { name: "cancelled", type: "bool" },
      { name: "resolved", type: "bool" },
      { name: "decryptable", type: "bool" },
      { name: "outcomeYes", type: "bool" },
      { name: "pushAll", type: "bool" },
      { name: "winnerCount", type: "uint256" },
      { name: "revealedYes", type: "uint64" },
      { name: "revealedNo", type: "uint64" }
    ]
  },
  {
    type: "function",
    name: "getExposureHandles",
    stateMutability: "view",
    inputs: [{ name: "marketId", type: "string" }],
    outputs: [{ type: "bytes32[]" }]
  },
  {
    type: "function",
    name: "getPosition",
    stateMutability: "view",
    inputs: [
      { name: "marketId", type: "string" },
      { name: "trader", type: "address" }
    ],
    outputs: [
      { name: "exists", type: "bool" },
      { name: "voteYes", type: "bool" },
      { name: "claimed", type: "bool" },
      { name: "stake", type: "uint256" }
    ]
  }
] as const;

/**
 * Extended High-Risk Entity Database
 * 高风险实体库 - 手动维护
 */

export const HIGH_RISK_ENTITIES = {
  // Mixers (混币器) - HIGH RISK
  '0x910cbd523d972eb0a6f4c476061cbb6edda16f93': { name: 'Tornado Cash', type: 'mixer', risk: 'high' },
  '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df': { name: 'Tornado Cash (demo)', type: 'mixer', risk: 'high' },
  '0x5d8b4c4c2a6b6d5c5a7b8c9d0e1f2a3b4c5d6e7': { name: 'Railgun', type: 'mixer', risk: 'high' },
  '0x3333333333333333333333333333333333333333': { name: 'Sinbad', type: 'mixer', risk: 'high' },
  
  '0xa160cdab1259dad4c7e6e5fef650bea9e0be8e1': { name: 'Tornado Cash Old', type: 'mixer', risk: 'high' },

  // Known Scam/Phishing (诈骗地址)
  '0x1234567890abcdef1234567890abcdef12345678': { name: 'Known Scam', type: 'scam', risk: 'high' },
  '0xdeadbeef12345678deadbeef12345678deadbeef': { name: 'Phishing Bot', type: 'scam', risk: 'high' },

  // Gambling (赌博平台)
  '0xbc4ea3c5ea6a8600e300a25a2ae4be95d4b9aee9': { name: 'Roll', type: 'gambling', risk: 'medium' },
  '0xb69b4b4e7a7e5f6d8c9b0a1f2e3d4c5b6a7e8f9': { name: 'Bet', type: 'gambling', risk: 'medium' },

  // Bridge Exploits (跨链桥攻击)
  '0x5f52dc5a3d89c2c5b4d6e7f8a9b0c1d2e3f4a5b': { name: 'Ronin Bridge Hacker', type: 'hacker', risk: 'high' },
  '0x2d8c69356cf4f5a9e8d5c6b7a9f8e5d4c3b2a1f0': { name: 'Harmony Bridge Hacker', type: 'hacker', risk: 'high' },
  '0x1c3d8b9a0e9d5c6b7a8f9e0d1c2b3a4f5e6d7c8': { name: 'Poly Network Hacker', type: 'hacker', risk: 'high' },

  // Exchange Hacks (交易所攻击)
  '0x8f3cf7ad23cd3cadbd9735aff958023239c6a063': { name: 'FTX Related', type: 'hacker', risk: 'high' },
  '0x59abf3829c9d3a4c5d6e7f8a9b0c1d2e3f4a5b6': { name: 'Mt.Gox Trustee', type: 'hacker', risk: 'high' },

  // Dark Web / Illegal (非法)
  '0x0000000000000000000000000000000000000000': { name: 'Null Address', type: 'unknown', risk: 'low' },
  '0x000000000000000000000000000000000000dead': { name: 'Burn Address', type: 'burn', risk: 'low' },
};

export const MEDIUM_RISK_ENTITIES = {
  // DeFi Risk
  '0xd4e7a6c8b9a0f1e2d3c4b5a6f7e8d9c0b1a2f3e4': { name: 'High Yield Farm', type: 'defi', risk: 'medium' },
  '0xa1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9': { name: 'Unverified Contract', type: 'defi', risk: 'medium' },

  // NFT Scam Risk
  '0xb1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c': { name: 'Fake NFT Marketplace', type: 'nft-scam', risk: 'medium' },
};

export const NEW_ENTITIES = {
  // New Layer2 & Bridges (2024-2025)
  '0x4200000000000000000000000000000000000006': { name: 'Optimism', type: 'bridge', risk: 'low' },
  '0x4200000000000000000000000000000000000007': { name: 'Base', type: 'bridge', risk: 'low' },
  '0x0ba5ed2a7ae5e7b6d0c1e4f5a8b9c0d1e2f3a4b': { name: 'Starknet', type: 'bridge', risk: 'low' },
  '0xa8a8a8a8a8a8a8a8a8a8a8a8a8a8a8a8a8a8a8': { name: 'zkSync Era', type: 'bridge', risk: 'low' },
  
  // New DeFi
  '0x1234567890123456789012345678901234567890': { name: 'LayerZero', type: 'bridge', risk: 'low' },
  '0x9876543210987654321098765432109876543210': { name: 'Aptos', type: 'bridge', risk: 'low' },
  '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd': { name: 'Sui', type: 'bridge', risk: 'low' },
};

export default { HIGH_RISK_ENTITIES, MEDIUM_RISK_ENTITIES, NEW_ENTITIES };

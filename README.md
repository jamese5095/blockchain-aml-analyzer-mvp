# AML Agent - Blockchain Anti-Money Laundering Analyzer

A multi-chain blockchain risk analysis tool that identifies high-risk addresses using entity database matching and behavioral pattern analysis.

## 🚀 Features

- **Multi-chain Support**: ETH, BSC, Polygon, Arbitrum, Avalanche, Fantom, Mantle, Scroll, zkSync Era
- **Entity Database**: 5,069+ known entities (exchanges, DeFi, bridges, mixers, hackers)
- **Risk Scoring**: White-list priority + blacklist detection + behavioral analysis
- **Pattern Detection**: Mixer interaction, bridge usage, gambling platform detection
- **Time Anomaly Detection**: Unusual trading hours analysis
- **Batch Analysis**: Multiple addresses analysis
- **REST API**: Easy integration
- **Web Dashboard**: User-friendly interface

## 📊 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Local JSON (5,069 entities)
- **APIs**: Etherscan, Infura (free tier)

## 🏗️ Project Structure

```
aml-agent/
├── server.js              # Main server
├── public/
│   └── index.html         # Web dashboard
├── src/
│   ├── analyzer.js        # Core risk analysis engine
│   ├── data/
│   │   ├── entity-db.js   # Entity database manager
│   │   └── graylist-manager.js
│   ├── aml/
│   │   ├── batch-analyzer.js
│   │   ├── cross-chain-tracker.js
│   │   ├── token-analyzer.js
│   │   └── fund-flow-tracer.js
│   └── utils/
├── data/
│   └── entities.json      # Entity database
└── package.json
```

## ⚠️ API Limitations (Engineering Reality)

This project honestly documents its limitations:

| Feature | Status | Note |
|---------|--------|------|
| Risk Analysis | ✅ Full | Works with local DB |
| Entity Lookup | ✅ Full | 5,069 entities |
| Transaction History | ❌ Limited | Etherscan free tier |
| Fund Flow Graph | ❌ Limited | Requires paid API |

**Why?**
- Blockchain data is public but requires indexing services
- Free APIs (Etherscan) have rate limits
- Self-hosted nodes require significant resources (~$500+/month)
- This is a real engineering challenge in blockchain analytics

## 📈 API Endpoints

```
POST /api/analyze     - Analyze address risk
POST /api/batch       - Batch analysis
GET  /api/stats       - Database statistics
GET  /api/search?q=   - Search entities
```

## 🧪 Testing

```bash
# Start server
node server.js

# Test analysis
curl -X POST http://localhost:4000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"address":"0xd8da6bf26964af9d7eed9e03e53415d37aa96044"}'
```

## 📝 License

MIT - Educational Purpose

## 👤 Author

James E - Blockchain Developer

## 🔗 Related

- Etherscan API: https://etherscan.io/apis
- Free RPCs: Infura, Alchemy, Ankr
- Self-hosting: https://geth.ethereum.org/

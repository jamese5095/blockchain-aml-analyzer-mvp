/**
 * AML Web Server
 * 
 * Simple HTTP server for AML Analyzer
 */

import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import MultiChainAML from './src/multi-chain/multi-chain-analyzer.js';
import { ChainTracker, EntityAssociator } from './src/aml/cross-chain-tracker.js';
import FundFlowTracer from './src/aml/fund-flow-tracer.js';
import DataAggregator from './src/data/data-aggregator.js';
import { grayListManager } from './src/data/graylist-manager.js';
import EnhancedDataSources from './src/data/enhanced-sources.js';
import TokenAnalyzer from './src/aml/token-analyzer.js';
import BatchAnalyzer from './src/aml/batch-analyzer.js';
import EnhancedFundFlowAnalyzer from './src/aml/enhanced-flow-analyzer.js';
import PatternFlowAnalyzer from './src/aml/pattern-flow-analyzer.js';
import AdvancedFlowVisualizer from './src/aml/advanced-flow-visualizer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Initialize AML Analyzer
const aml = new MultiChainAML();
const chainTracker = new ChainTracker();
const entityAssociator = new EntityAssociator();
const fundFlowTracer = new FundFlowTracer();
const dataAggregator = new DataAggregator();
const enhancedSources = new EnhancedDataSources();
const tokenAnalyzer = new TokenAnalyzer();
const batchAnalyzer = new BatchAnalyzer(aml);
const enhancedFlowAnalyzer = new EnhancedFundFlowAnalyzer();
const patternFlowAnalyzer = new PatternFlowAnalyzer();
const advancedFlowVisualizer = new AdvancedFlowVisualizer();

// API Routes

// Analyze address
app.post('/api/analyze', async (req, res) => {
  try {
    const { address, chain } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    
    console.log(`[API] Analyzing: ${address} on ${chain || 'auto'}`);
    
    const result = await aml.analyze(address, { chain });
    
    res.json(result);
  } catch (error) {
    console.error('[API] Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Batch analyze
app.post('/api/batch', async (req, res) => {
  try {
    const { addresses, chain } = req.body;
    
    if (!addresses || !Array.isArray(addresses)) {
      return res.status(400).json({ error: 'Addresses array is required' });
    }
    
    console.log(`[API] Batch analyzing ${addresses.length} addresses`);
    
    const results = await aml.batchAnalyze(addresses, { chain });
    
    res.json({ results });
  } catch (error) {
    console.error('[API] Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Get stats
app.get('/api/stats', (req, res) => {
  try {
    const stats = aml.entityDb.getStats();
    const chains = aml.getSupportedChains();
    
    res.json({
      entityCount: stats.total,
      byType: stats.byType,
      byRisk: stats.byRisk,
      supportedChains: chains.length,
      chains: chains.map(c => c.name)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get supported chains
app.get('/api/chains', (req, res) => {
  res.json(aml.getSupportedChains());
});

// Cross-chain tracking
app.post('/api/track', async (req, res) => {
  try {
    const { address, chain } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    
    console.log(`[API] Cross-chain tracking: ${address}`);
    
    const result = await chainTracker.trackCrossChain(address, chain || 'eth');
    
    res.json(result);
  } catch (error) {
    console.error('[API] Track Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Entity association analysis
app.post('/api/associate', async (req, res) => {
  try {
    const { address, chain } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    
    console.log(`[API] Entity association: ${address}`);
    
    // 获取交易数据
    const transactions = await chainTracker.getTransactions(chain || 'eth', address);
    const result = await entityAssociator.analyzeAssociations(address, transactions);
    
    res.json(result);
  } catch (error) {
    console.error('[API] Associate Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Get entity network (for visualization)
app.get('/api/entities', (req, res) => {
  const entities = entityAssociator.getKnownEntities();
  res.json({ entities, count: entities.length });
});

// Fund flow tracing
app.post('/api/flow', async (req, res) => {
  try {
    const { address, depth = 2, apiKeys } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    
    // 使用用户提供的 API key 或默认
    if (apiKeys?.etherscan) {
      fundFlowTracer.etherscanKey = apiKeys.etherscan;
    }
    
    console.log(`[API] Fund flow tracing: ${address} (API Key: ${fundFlowTracer.etherscanKey ? 'provided' : 'default'})`);
    
    const result = await fundFlowTracer.traceFlow(address, { depth });
    
    res.json(result);
  } catch (error) {
    console.error('[API] Flow Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Simple fund flow
app.post('/api/flow/simple', async (req, res) => {
  try {
    const { address } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    
    const result = await fundFlowTracer.getSimpleFlow(address);
    
    res.json(result);
  } catch (error) {
    console.error('[API] Simple Flow Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Data aggregation (expand entity database)
app.post('/api/aggregate', async (req, res) => {
  try {
    console.log('[API] Running data aggregation...');
    
    const result = await dataAggregator.saveAggregatedData();
    
    res.json({
      success: true,
      timestamp: result.timestamp,
      totalCount: result.totalCount,
      sources: Object.keys(result.sources),
      byRisk: result.byRisk
    });
  } catch (error) {
    console.error('[API] Aggregation Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Get aggregation stats
app.get('/api/aggregate/stats', (req, res) => {
  res.json(dataAggregator.getStats());
});

// Graylist management
app.get('/api/graylist', (req, res) => {
  try {
    const { source, status, limit, offset } = req.query;
    const result = grayListManager.getList({
      source,
      status,
      limit: parseInt(limit) || 100,
      offset: parseInt(offset) || 0
    });
    res.json(result);
  } catch (error) {
    console.error('[API] Graylist Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/graylist/add', (req, res) => {
  try {
    const { address, source, metadata } = req.body;
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    const result = grayListManager.add(address, source || 'manual', metadata || {});
    res.json(result);
  } catch (error) {
    console.error('[API] Graylist Add Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/graylist/import', async (req, res) => {
  try {
    // 从归集数据导入
    const aggregated = await dataAggregator.aggregateAll();
    const result = await grayListManager.importFromAggregator(aggregated);
    res.json(result);
  } catch (error) {
    console.error('[API] Graylist Import Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/graylist/search/:address', (req, res) => {
  try {
    const { address } = req.params;
    const result = grayListManager.search(address);
    res.json(result || { found: false });
  } catch (error) {
    console.error('[API] Graylist Search Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Enhanced Data Sources
app.post('/api/enhanced/fetch', async (req, res) => {
  try {
    console.log('[API] Fetching enhanced data sources...');
    const result = await enhancedSources.enhanceAll();
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('[API] Enhanced Fetch Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/enhanced', (req, res) => {
  res.json(enhancedSources.getAll());
});

app.get('/api/enhanced/:address', (req, res) => {
  const { address } = req.params;
  const result = enhancedSources.lookup(address);
  res.json(result || { found: false });
});

// Token Holdings Analysis
app.post('/api/tokens', async (req, res) => {
  try {
    const { address } = req.body;
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    const result = await tokenAnalyzer.analyzeHoldings(address);
    res.json(result);
  } catch (error) {
    console.error('[API] Token Analysis Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Batch Analysis
app.post('/api/batch', async (req, res) => {
  try {
    const { addresses, chain } = req.body;
    
    if (!addresses || !Array.isArray(addresses)) {
      return res.status(400).json({ error: 'Addresses array is required' });
    }
    
    if (addresses.length > 1000) {
      return res.status(400).json({ error: 'Maximum 1000 addresses per batch' });
    }
    
    console.log(`[API] Batch analyzing ${addresses.length} addresses`);
    
    const result = await batchAnalyzer.analyzeBatch(addresses, { chain });
    
    res.json(result);
  } catch (error) {
    console.error('[API] Batch Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Export batch results
app.get('/api/batch/export/csv', (req, res) => {
  try {
    const { filename } = req.query;
    if (!filename) {
      return res.status(400).json({ error: 'Filename is required' });
    }
    const result = batchAnalyzer.loadResult(filename);
    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }
    const csv = batchAnalyzer.exportCSV(result);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${filename.replace('.json', '.csv')}`);
    res.send(csv);
  } catch (error) {
    console.error('[API] Export Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Get batch history
app.get('/api/batch/history', (req, res) => {
  res.json(batchAnalyzer.getHistory());
});

// Load batch result
app.get('/api/batch/:filename', (req, res) => {
  const { filename } = req.params;
  const result = batchAnalyzer.loadResult(filename);
  if (!result) {
    return res.status(404).json({ error: 'Result not found' });
  }
  res.json(result);
});

// Enhanced Flow Analysis (Detailed)
app.post('/api/flow/enhanced', async (req, res) => {
  try {
    const { address, depth = 3 } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    
    console.log(`[API] Enhanced flow analysis: ${address}`);
    
    const result = await enhancedFlowAnalyzer.analyze(address, { depth });
    
    res.json(result);
  } catch (error) {
    console.error('[API] Enhanced Flow Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Pattern-Based Flow Analysis (Style-focused)
app.post('/api/flow/pattern', async (req, res) => {
  try {
    const { address, depth = 2 } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    
    console.log(`[API] Pattern flow analysis: ${address}`);
    
    const result = await patternFlowAnalyzer.analyze(address, { depth });
    
    res.json(result);
  } catch (error) {
    console.error('[API] Pattern Flow Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Advanced Flow Visualization (3 layers + Timeline)
app.post('/api/flow/advanced', async (req, res) => {
  try {
    const { address, depth = 3 } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }
    
    console.log(`[API] Advanced flow analysis: ${address} (depth=${depth})`);
    
    const result = await advancedFlowVisualizer.analyze(address, { depth });
    
    res.json(result);
  } catch (error) {
    console.error('[API] Advanced Flow Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════╗
║   🦞 AML Analyzer Web Server              ║
║   =====================================   ║
║   🌐 http://localhost:${PORT}               ║
║   📊 API: http://localhost:${PORT}/api      ║
╚═══════════════════════════════════════════╝
  `);
});

export default app;

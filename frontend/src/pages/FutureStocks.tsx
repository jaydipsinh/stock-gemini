import React, { useState } from 'react';
import {
  Box, Typography, Stack, Chip, Paper, Button, Grid,
  FormControl, InputLabel, Select, MenuItem, Slider,
  CircularProgress, Alert, IconButton, Tooltip, LinearProgress,
  ToggleButtonGroup, ToggleButton, Collapse, TextField, InputAdornment
} from '@mui/material';
import {
  FilterList, Refresh, Download, ExpandMore, ExpandLess, Clear, Search
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { fetchFutureStocks, exportCSV } from '../services/api';
import { StockTable } from '../components/StockTable';
import type { StockResult } from '../utils/types';

const SECTORS = [
  'All', 'Banking', 'IT', 'Energy', 'Auto', 'FMCG', 'Pharma',
  'Finance', 'Metal', 'Infrastructure', 'Telecom', 'Consumer', 'Realty', 'Capital Goods'
];

export default function FutureStocksPage() {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [sector, setSector] = useState('All');
  const [minScore, setMinScore] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['future-stocks', sector, minScore, tradeType],
    queryFn: () =>
      fetchFutureStocks({
        sector: sector !== 'All' ? sector : undefined,
        min_score: minScore > 0 ? minScore : undefined,
        trade_type: tradeType,
        limit: 250,
      }),
    refetchInterval: 300_000,
  });

  const rawStocks: StockResult[] = (data?.stocks as any) ?? [];

  // Filter stocks by search query (symbol, name, sector)
  const stocks = rawStocks.filter(s => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.symbol.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.sector.toLowerCase().includes(q)
    );
  });

  const handleReset = () => {
    setSector('All');
    setMinScore(0);
    setSearchQuery('');
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5, md: 3 } }}>
      {/* Header Bar */}
      <Stack direction="row" spacing={1.5} alignItems="center" mb={2} flexWrap="wrap">
        <Typography variant="h5" fontWeight={800}>
          All F&O Stocks Directory
        </Typography>

        <ToggleButtonGroup
          value={tradeType}
          exclusive
          onChange={(_, val) => val && setTradeType(val)}
          size="small"
        >
          <ToggleButton value="buy" sx={{ fontWeight: 800, color: 'success.main', '&.Mui-selected': { bgcolor: 'success.main', color: 'common.white' } }}>
            🟢 BEST BUY (LONG)
          </ToggleButton>
          <ToggleButton value="sell" sx={{ fontWeight: 800, color: 'error.main', '&.Mui-selected': { bgcolor: 'error.main', color: 'common.white' } }}>
            🔴 BEST SELL (SHORT)
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Live Search Input Filter */}
        <TextField
          size="small"
          placeholder="Search stock symbol, name, sector..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ width: { xs: '100%', sm: 220, md: 260 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search fontSize="small" />
              </InputAdornment>
            ),
          }}
        />

        <Chip label={`${stocks.length} Future Stocks`} size="small" color="primary" sx={{ fontWeight: 800 }} />
        {(isLoading || isFetching) && <CircularProgress size={18} />}

        <Box flex={1} />

        <Tooltip title="Refresh">
          <IconButton size="small" onClick={() => refetch()}><Refresh /></IconButton>
        </Tooltip>
        <Tooltip title="Export CSV">
          <IconButton size="small" onClick={() => exportCSV(minScore)}><Download /></IconButton>
        </Tooltip>
        <Button
          size="small"
          variant="outlined"
          startIcon={<FilterList />}
          endIcon={filtersOpen ? <ExpandLess /> : <ExpandMore />}
          onClick={() => setFiltersOpen(!filtersOpen)}
          sx={{ fontWeight: 700 }}>
          Filters
        </Button>
      </Stack>

      {/* Filters panel */}
      <Collapse in={filtersOpen}>
        <Paper sx={{ p: 2, mb: 2.5, borderRadius: 2 }} elevation={1}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <FormControl size="small" fullWidth>
                <InputLabel>Sector Filter</InputLabel>
                <Select value={sector} label="Sector Filter" onChange={e => setSector(e.target.value)}>
                  {SECTORS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Min AI Score (100 Pts): <strong>{minScore}</strong>
              </Typography>
              <Slider value={minScore} min={0} max={100} step={5}
                onChange={(_, v) => setMinScore(v as number)} size="small" />
            </Grid>
            <Grid item xs="auto">
              <Button size="small" startIcon={<Clear />} onClick={handleReset} sx={{ fontWeight: 700 }}>
                Reset
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Collapse>

      {/* Error / Loading */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load F&O stocks. {(error as Error).message}
        </Alert>
      )}

      {isLoading && <LinearProgress sx={{ mb: 1.5 }} />}

      {/* Table */}
      <StockTable data={stocks} loading={isLoading} />

      {/* Footer */}
      <Typography variant="caption" color="text.secondary" mt={1.5} display="block">
        Scanned 209 official NSE F&O stocks. Refreshes every 5 minutes. Last update: {data?.timestamp ?? '—'}
      </Typography>
    </Box>
  );
}

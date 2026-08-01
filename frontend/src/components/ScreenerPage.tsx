import React, { useState } from 'react';
import {
  Box, Typography, Stack, Chip, Alert, LinearProgress,
  IconButton, Tooltip, ToggleButtonGroup, ToggleButton, TextField, InputAdornment
} from '@mui/material';
import { Refresh, Download, Search } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { StockTable } from './StockTable';
import { exportCSV } from '../services/api';
import type { StockResult, StocksResponse } from '../utils/types';

interface Props {
  title: string;
  subtitle?: string;
  icon?: string;
  queryKey: string;
  fetcher: (tradeType: 'buy' | 'sell') => Promise<StocksResponse>;
  refetchInterval?: number;
}

export const ScreenerPage: React.FC<Props> = ({
  title, subtitle, icon, queryKey, fetcher, refetchInterval = 300_000,
}) => {
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, error, refetch, isFetching } = useQuery<StocksResponse>({
    queryKey: [queryKey, tradeType],
    queryFn: () => fetcher(tradeType),
    refetchInterval,
  });

  const rawStocks: StockResult[] = (data?.stocks as any) ?? [];

  // Filter stocks by search query
  const stocks = rawStocks.filter(stock => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      stock.symbol.toLowerCase().includes(q) ||
      stock.name.toLowerCase().includes(q) ||
      stock.sector.toLowerCase().includes(q)
    );
  });

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5, md: 3 } }}>
      <Stack direction="row" spacing={1.5} alignItems="center" mb={2} flexWrap="wrap">
        <Typography variant="h5" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {icon} {title}
        </Typography>

        {/* BUY / SELL Toggle Button */}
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

        {/* Live Search Stock Filter */}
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

        {data && <Chip label={`${stocks.length} F&O Stocks`} size="small" color={tradeType === 'buy' ? 'success' : 'error'} sx={{ fontWeight: 800 }} />}
        {(isLoading || isFetching) && <LinearProgress sx={{ width: 80, ml: 1 }} />}

        <Box flex={1} />

        <Tooltip title="Refresh">
          <IconButton size="small" onClick={() => refetch()}><Refresh /></IconButton>
        </Tooltip>
        <Tooltip title="Export CSV">
          <IconButton size="small" onClick={() => exportCSV()}><Download /></IconButton>
        </Tooltip>
      </Stack>

      {subtitle && (
        <Typography variant="body2" color="text.secondary" mb={2} fontWeight={500}>{subtitle}</Typography>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {(error as Error).message}
        </Alert>
      )}

      {!isLoading && stocks.length === 0 && !error && (
        <Alert severity="info">No {tradeType.toUpperCase()} stocks match "{searchQuery}" right now.</Alert>
      )}

      <StockTable data={stocks} loading={isLoading} />

      <Typography variant="caption" color="text.secondary" mt={1.5} display="block">
        Last updated: {data?.timestamp ?? '—'} • Refreshes every 5 min • 209 F&O Stocks
      </Typography>
    </Box>
  );
};

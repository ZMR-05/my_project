import React from 'react';
import { Text, StyleSheet } from 'react-native';

export function PriceTag({ price, originalPrice, size = 'medium' }) {
  const isLarge = size === 'large';
  return (
    <Text style={styles.container}>
      <Text style={[styles.symbol, { fontSize: isLarge ? 16 : 12 }]}>¥</Text>
      <Text style={[styles.price, { fontSize: isLarge ? 24 : 16 }]}>{price}</Text>
      {originalPrice && originalPrice > price && (
        <Text style={styles.original}>¥{originalPrice}</Text>
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  symbol: {
    color: '#FF6B6B',
    fontWeight: '700',
  },
  price: {
    color: '#FF6B6B',
    fontWeight: '700',
  },
  original: {
    fontSize: 11,
    color: '#B2BEC3',
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
});

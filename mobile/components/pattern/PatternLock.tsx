/**
 * Pattern Lock component.
 * 3x3 grid for pattern-based authentication.
 */

import React, { useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, GestureResponderEvent } from 'react-native';
import { useThemeStore } from '@/stores/themeStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_SIZE = 3;
const DOT_SIZE = 24;
const GRID_PADDING = 40;
const GRID_WIDTH = SCREEN_WIDTH - GRID_PADDING * 2;
const CELL_SIZE = GRID_WIDTH / GRID_SIZE;
const HIT_SIZE = CELL_SIZE * 0.7;

interface Props {
  onComplete: (pattern: number[]) => void;
  title?: string;
  subtitle?: string;
  error?: string | null;
  clearOnComplete?: boolean;
}

interface DotPosition {
  x: number;
  y: number;
}

function getDotPositions(): DotPosition[] {
  const positions: DotPosition[] = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      positions.push({
        x: col * CELL_SIZE + CELL_SIZE / 2,
        y: row * CELL_SIZE + CELL_SIZE / 2,
      });
    }
  }
  return positions;
}

function findClosestDot(
  x: number,
  y: number,
  positions: DotPosition[]
): number | null {
  for (let i = 0; i < positions.length; i++) {
    const dx = x - positions[i].x;
    const dy = y - positions[i].y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < HIT_SIZE / 2) {
      return i;
    }
  }
  return null;
}

export function PatternLock({ onComplete, title, subtitle, error, clearOnComplete = true }: Props) {
  const { colors } = useThemeStore();
  const [selected, setSelected] = useState<number[]>([]);
  const [isActive, setIsActive] = useState(false);
  const positions = useRef(getDotPositions()).current;

  const handleTouchStart = useCallback((event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent;
    const dotIndex = findClosestDot(locationX, locationY, positions);
    if (dotIndex !== null && !selected.includes(dotIndex)) {
      setSelected([dotIndex]);
      setIsActive(true);
    }
  }, [positions, selected]);

  const handleTouchMove = useCallback((event: GestureResponderEvent) => {
    if (!isActive) return;
    const { locationX, locationY } = event.nativeEvent;
    const dotIndex = findClosestDot(locationX, locationY, positions);
    if (dotIndex !== null && !selected.includes(dotIndex)) {
      setSelected(prev => [...prev, dotIndex]);
    }
  }, [isActive, positions, selected]);

  const handleTouchEnd = useCallback(() => {
    if (selected.length >= 4) {
      onComplete(selected);
    }
    if (clearOnComplete) {
      setTimeout(() => setSelected([]), 500);
    }
    setIsActive(false);
  }, [selected, onComplete, clearOnComplete]);

  const renderLines = () => {
    if (selected.length < 2) return null;
    const lines = [];
    for (let i = 0; i < selected.length - 1; i++) {
      const from = positions[selected[i]];
      const to = positions[selected[i + 1]];
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);
      lines.push(
        <View
          key={`line-${i}`}
          style={[
            styles.line,
            {
              width: length,
              left: from.x,
              top: from.y - 2,
              transform: [{ rotate: `${angle}rad` }],
              backgroundColor: colors.primary,
            },
          ]}
        />
      );
    }
    return lines;
  };

  return (
    <View style={styles.container}>
      {title && <Text style={[styles.title, { color: colors.text }]}>{title}</Text>}
      {subtitle && <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
      
      <View
        style={[styles.grid, { backgroundColor: colors.surfaceVariant }]}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {renderLines()}
        {positions.map((pos, index) => {
          const isSelected = selected.includes(index);
          return (
            <View
              key={index}
              style={[
                styles.dotContainer,
                {
                  left: pos.x - DOT_SIZE / 2 - 4,
                  top: pos.y - DOT_SIZE / 2 - 4,
                },
              ]}
            >
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.border,
                    borderColor: isSelected ? colors.primary : colors.border,
                    transform: [{ scale: isSelected ? 1.2 : 1 }],
                  },
                ]}
              />
            </View>
          );
        })}
      </View>

      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
    textAlign: 'center',
  },
  grid: {
    width: GRID_WIDTH,
    height: GRID_WIDTH,
    borderRadius: 16,
    padding: 0,
    position: 'relative',
  },
  dotContainer: {
    position: 'absolute',
    width: DOT_SIZE + 8,
    height: DOT_SIZE + 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    borderWidth: 2,
  },
  line: {
    position: 'absolute',
    height: 3,
    borderRadius: 1.5,
    transformOrigin: 'left',
  },
  error: {
    fontSize: 13,
    marginTop: 12,
    textAlign: 'center',
  },
});

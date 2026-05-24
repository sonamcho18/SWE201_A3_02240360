import React, { ComponentProps } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
}

/** Thin wrapper around Ionicons so call sites can pass icon names as plain strings. */
export default function Icon({ name, size = 22, color = '#2c241b' }: IconProps) {
  return (
    <Ionicons name={name as ComponentProps<typeof Ionicons>['name']} size={size} color={color} />
  );
}

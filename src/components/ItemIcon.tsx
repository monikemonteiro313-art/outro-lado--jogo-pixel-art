import React from 'react';
import { InventoryItemId } from '../game/types';

interface ItemIconProps {
  id: InventoryItemId;
  active?: boolean;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ id, active = false }) => {
  switch (id) {
    case 'talisman':
      return (
        <svg viewBox="0 0 16 16" className="w-7 h-7 pixelated" aria-hidden="true">
          <rect x="6" y="1" width="4" height="2" fill="#1E293B" />
          <rect x="5" y="3" width="1" height="2" fill="#1E293B" />
          <rect x="10" y="3" width="1" height="2" fill="#1E293B" />
          <rect x="5" y="5" width="6" height="8" fill="#0F172A" />
          <rect
            x="6"
            y="6"
            width="4"
            height="6"
            fill={active ? '#EAB308' : '#475569'}
          />
          <rect
            x="7"
            y="7"
            width="2"
            height="3"
            fill={active ? '#FEF9C3' : '#94A3B8'}
          />
        </svg>
      );

    case 'drawing':
      return (
        <svg viewBox="0 0 16 16" className="w-7 h-7 pixelated" aria-hidden="true">
          <rect x="2" y="2" width="12" height="12" fill="#F8FAFC" />
          <rect x="2" y="2" width="12" height="5" fill="#1E293B" />
          <rect x="3" y="3" width="1" height="1" fill="#FACC15" />
          <rect x="11" y="3" width="2" height="2" fill="#FDE047" />
          <rect x="5" y="6" width="2" height="2" fill="#F3D27A" />
          <rect x="5" y="8" width="2" height="4" fill="#8B1E24" />
          <rect x="9" y="5" width="3" height="7" fill="#090D16" />
          <rect x="9" y="6" width="1" height="1" fill="#FACC15" />
          <rect x="11" y="6" width="1" height="1" fill="#FACC15" />
          <rect x="10" y="8" width="1" height="1" fill="#FDE047" />
        </svg>
      );

    case 'hairpin':
      return (
        <svg viewBox="0 0 16 16" className="w-7 h-7 pixelated" aria-hidden="true">
          <rect x="3" y="6" width="9" height="1" fill="#CBD5E1" />
          <rect x="12" y="7" width="1" height="2" fill="#94A3B8" />
          <rect x="4" y="9" width="8" height="1" fill="#E2E8F0" />
          <rect x="4" y="10" width="2" height="1" fill="#64748B" />
        </svg>
      );

    case 'master_key':
      return (
        <svg viewBox="0 0 16 16" className="w-7 h-7 pixelated" aria-hidden="true">
          <rect x="2" y="5" width="5" height="5" fill="#D97706" />
          <rect x="3" y="6" width="3" height="3" fill="#090D16" />
          <rect x="7" y="7" width="7" height="2" fill="#FBBF24" />
          <rect x="11" y="9" width="1" height="2" fill="#D97706" />
          <rect x="13" y="9" width="1" height="3" fill="#FBBF24" />
        </svg>
      );

    case 'bread':
      return (
        <svg viewBox="0 0 16 16" className="w-7 h-7 pixelated" aria-hidden="true">
          <rect x="3" y="6" width="10" height="6" fill="#92400E" />
          <rect x="4" y="5" width="8" height="2" fill="#D97706" />
          <rect x="4" y="7" width="8" height="4" fill="#F59E0B" />
          <rect x="6" y="6" width="1" height="2" fill="#FEF3C7" />
          <rect x="9" y="6" width="1" height="2" fill="#FEF3C7" />
        </svg>
      );

    case 'apple':
      return (
        <svg viewBox="0 0 16 16" className="w-7 h-7 pixelated" aria-hidden="true">
          <rect x="7" y="2" width="2" height="2" fill="#78350F" />
          <rect x="9" y="2" width="3" height="2" fill="#16A34A" />
          <rect x="4" y="4" width="8" height="8" fill="#DC2626" />
          <rect x="5" y="12" width="6" height="1" fill="#991B1B" />
          <rect x="5" y="5" width="2" height="3" fill="#FCA5A5" />
          <rect x="10" y="6" width="2" height="5" fill="#991B1B" />
        </svg>
      );

    case 'bandaid':
      return (
        <svg viewBox="0 0 16 16" className="w-7 h-7 pixelated" aria-hidden="true">
          <rect x="2" y="5" width="12" height="6" fill="#FDE68A" />
          <rect x="2" y="10" width="12" height="1" fill="#D97706" />
          <rect x="6" y="5" width="4" height="6" fill="#F8FAFC" />
          <rect x="4" y="7" width="1" height="1" fill="#B45309" />
          <rect x="11" y="7" width="1" height="1" fill="#B45309" />
          <rect x="7" y="7" width="2" height="2" fill="#EF4444" />
        </svg>
      );

    case 'bandage':
      return (
        <svg viewBox="0 0 16 16" className="w-7 h-7 pixelated" aria-hidden="true">
          <rect x="3" y="4" width="7" height="8" fill="#E2E8F0" />
          <rect x="4" y="5" width="5" height="6" fill="#F8FAFC" />
          <rect x="5" y="7" width="3" height="2" fill="#94A3B8" />
          <rect x="10" y="9" width="4" height="3" fill="#CBD5E1" />
          <rect x="10" y="9" width="2" height="3" fill="#94A3B8" />
        </svg>
      );
  }
};

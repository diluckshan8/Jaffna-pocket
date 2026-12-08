import React from 'react';
import type { Inventory } from '../game/types';

export interface ShopItemDef {
  key: keyof Inventory;
  name: string;
  price: number;
  description: string;
}

export const SHOP_ITEMS: ShopItemDef[] = [
  {
    key: 'palmOrb',
    name: 'Palm Orb',
    price: 120,
    description: 'Hand-woven Palmyra orb for catching wild Yalpanam creatures.',
  },
  {
    key: 'goldOrb',
    name: 'Gold Palmyra Orb',
    price: 280,
    description: 'Temple-gilded orb with 1.85× catch rate for rare creatures.',
  },
  {
    key: 'nelliTonic',
    name: 'Nelli Tonic',
    price: 90,
    description: 'Refreshing Jaffna gooseberry tonic that restores 35 HP.',
  },
  {
    key: 'jaggeryElixir',
    name: 'Jaggery Elixir',
    price: 200,
    description: 'Rich palmyra jaggery brew that restores 70 HP in tough fights.',
  },
];

interface MarketModalProps {
  rupees: number;
  inventory: Inventory;
  onBuy: (item: ShopItemDef) => void;
  onClose: () => void;
}

export const MarketModal: React.FC<MarketModalProps> = ({
  rupees,
  inventory,
  onBuy,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chunnakam Market"
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(18, 12, 8, 0.78)' }}
    >
      <div className="w-full max-w-lg rounded-2xl border-2 border-[#d4a348] bg-[#211711] text-[#faf2e1] shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#4a3628]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#fff4dc]">
              Chunnakam Market
            </h2>
            <p className="text-xs text-[#cbb696]">
              Amma Rani’s Outfitter · Balance:{' '}
              <span className="font-mono-num font-bold text-[#f7cc5c]">
                Rs. {Math.round(rupees)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-[#33241a] hover:bg-[#473224] text-xs font-bold text-[#f7e7cb] border border-[#6b4f39] cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="p-5 flex flex-col gap-2.5">
          {SHOP_ITEMS.map((item) => {
            const canAfford = rupees >= item.price;
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#2a1e16] border border-[#523c2c]"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-sm text-[#fff5e2]">
                      {item.name}
                    </span>
                    <span className="font-mono-num text-xs text-[#bfa988]">
                      Owned: {inventory[item.key]}
                    </span>
                  </div>
                  <p className="text-xs text-[#cbb89a] mt-0.5">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuy(item)}
                  className="px-3.5 py-2 rounded-lg bg-[#d95326] hover:bg-[#eb6132] disabled:bg-[#3d2d22] disabled:text-[#8c7760] text-xs font-bold text-[#fff8eb] font-mono-num cursor-pointer whitespace-nowrap disabled:cursor-not-allowed"
                >
                  Buy Rs.{item.price}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

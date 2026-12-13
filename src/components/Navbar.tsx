import React from 'react';
import { MenuCategory } from '../data/menuData';
import { toPersianDigits } from '../utils/scrollStoryMath';
import { FlameIcon, SearchOutlineIcon } from './Icons';

interface NavbarProps {
  cartCount: number;
  onOpenNavDrawer: () => void;
  onOpenMenu: (category: MenuCategory) => void;
  onOpenSearch: () => void;
  onScrollTop: () => void;
}

export function Navbar({
  cartCount,
  onOpenNavDrawer,
  onOpenMenu,
  onOpenSearch,
  onScrollTop,
}: NavbarProps) {
  return (
    <header id="nav" aria-label="ناوبری اصلی">
      <button
        type="button"
        className="nav-menu-btn"
        aria-label="باز کردن منوی ناوبری"
        onClick={onOpenNavDrawer}
      >
        <span className="nav-menu-bar" />
        <span className="nav-menu-bar" />
        <span className="nav-menu-bar" />
      </button>

      <a
        href="/"
        className="nav-wordmark-sm"
        aria-label="امبر و بان — بازگشت به بالا"
        onClick={(e) => {
          e.preventDefault();
          onScrollTop();
        }}
      >
        <span>امبر </span>
        <span className="flame-anchor mx-[0.12em]">
          و
          <FlameIcon className="flame-svg" style={{ left: '50%', transform: 'translateX(-50%)' }} />
        </span>
        <span> بان</span>
      </a>

      <a
        href="/"
        className="nav-logo-center"
        aria-label="امبر و بان"
        onClick={(e) => {
          e.preventDefault();
          onScrollTop();
        }}
      >
        <span className="flame-anchor">
          امبر
          <FlameIcon className="flame-svg" style={{ right: '0.18em' }} />
        </span>
        <span className="flame-anchor mx-[0.14em]">
          و
          <FlameIcon className="flame-svg" style={{ left: '50%', transform: 'translateX(-50%)' }} />
        </span>
        <span>بان</span>
      </a>

      <div className="nav-end">
        <nav className="nav-links" aria-label="دسته‌بندی منو">
          <button
            type="button"
            className="nav-link"
            onClick={() => onOpenMenu('burgers')}
          >
            برگرها
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => onOpenMenu('sides')}
          >
            پیش‌غذاها
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => onOpenMenu('drinks')}
          >
            نوشیدنی‌ها
          </button>
        </nav>

        <button
          type="button"
          className="nav-order-pill"
          onClick={() => onOpenMenu('burgers')}
        >
          <span>سفارش آنلاین</span>
          {cartCount > 0 && (
            <span aria-label={`تعداد اقلام سبد خرید ${cartCount}`}>
              ({toPersianDigits(cartCount)})
            </span>
          )}
        </button>

        <button
          type="button"
          className="nav-search-btn"
          aria-label="جستجو در منو"
          onClick={onOpenSearch}
        >
          <SearchOutlineIcon />
        </button>
      </div>
    </header>
  );
}

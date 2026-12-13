import React, { useMemo, useState } from 'react';
import { Minus, Plus, X, Check, MapPin, Clock, Send } from 'lucide-react';
import {
  BRANCHES,
  CONCIERGE_REPLIES,
  MENU_ITEMS,
  MenuCategory,
} from '../data/menuData';
import {
  formatToman,
  isValidIranianMobile,
  toPersianDigits,
} from '../utils/scrollStoryMath';
import { ChatBubbleIcon } from './Icons';

export interface CartMap {
  [itemId: string]: number;
}

interface InteractiveOverlaysProps {
  menuOpen: boolean;
  menuCategory: MenuCategory;
  onChangeMenuCategory: (cat: MenuCategory) => void;
  onCloseMenu: () => void;
  navOpen: boolean;
  onCloseNav: () => void;
  searchOpen: boolean;
  onCloseSearch: () => void;
  chatOpen: boolean;
  onToggleChat: () => void;
  onCloseChat: () => void;
  cart: CartMap;
  onUpdateCart: (itemId: string, delta: number) => void;
  onClearCart: () => void;
  onJumpToProgress: (s: number) => void;
}

interface ChatMessage {
  id: number;
  sender: 'kitchen' | 'guest';
  text: string;
}

const CATEGORY_LABELS: Record<MenuCategory, string> = {
  burgers: 'برگرها',
  sides: 'پیش‌غذاها',
  drinks: 'نوشیدنی‌ها',
};

export function InteractiveOverlays({
  menuOpen,
  menuCategory,
  onChangeMenuCategory,
  onCloseMenu,
  navOpen,
  onCloseNav,
  searchOpen,
  onCloseSearch,
  chatOpen,
  onToggleChat,
  onCloseChat,
  cart,
  onUpdateCart,
  onClearCart,
  onJumpToProgress,
}: InteractiveOverlaysProps) {
  const [selectedBranch, setSelectedBranch] = useState(BRANCHES[0].id);
  const [customerPhone, setCustomerPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'kitchen',
      text: 'سلام، به آشپزخانه اسمش‌برگر امبر و بان خوش آمدید. چطور می‌توانیم راهنمایی‌تان کنیم؟',
    },
  ]);

  const filteredItems = useMemo(
    () => MENU_ITEMS.filter((item) => item.category === menuCategory),
    [menuCategory]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return MENU_ITEMS.slice(0, 6);
    return MENU_ITEMS.filter(
      (item) =>
        item.name.includes(q) ||
        item.description.includes(q) ||
        CATEGORY_LABELS[item.category].includes(q)
    );
  }, [searchQuery]);

  const cartSummary = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const item of MENU_ITEMS) {
      const qty = cart[item.id] ?? 0;
      if (qty > 0) {
        count += qty;
        total += qty * item.priceToman;
      }
    }
    return { count, total };
  }, [cart]);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartSummary.count === 0) return;
    if (!isValidIranianMobile(customerPhone)) {
      setPhoneError('لطفاً شماره موبایل معتبر ایران وارد کنید (مثلاً ۰۹۱۲۳۴۵۶۷۸۹)');
      return;
    }
    setPhoneError('');
    const code = `EB-${toPersianDigits(Math.floor(1000 + Math.random() * 9000))}`;
    setOrderCode(code);
    onClearCart();
    setCustomerPhone('');
  };

  const handleSendChat = (text: string, presetAnswer?: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const guestId = Date.now();
    const replyText =
      presetAnswer ??
      (trimmed.includes('شعبه') || trimmed.includes('آدرس')
        ? CONCIERGE_REPLIES[0].answer
        : trimmed.includes('ساعت') || trimmed.includes('باز')
        ? CONCIERGE_REPLIES[2].answer
        : trimmed.includes('پیشنهاد') || trimmed.includes('ترافل')
        ? CONCIERGE_REPLIES[1].answer
        : 'پیام شما دریافت شد. می‌توانید از بخش «سفارش آنلاین» مستقیم سفارش خود را ثبت کنید یا یکی از شعب جردن، فرشته و شهرک غرب را انتخاب نمایید.');

    setMessages((prev) => [
      ...prev,
      { id: guestId, sender: 'guest', text: trimmed },
      { id: guestId + 1, sender: 'kitchen', text: replyText },
    ]);
    setChatInput('');
  };

  return (
    <>
      {/* Fixed Mustard Chat Button */}
      <button
        id="chat"
        type="button"
        aria-label={chatOpen ? 'بستن گفت‌وگو با آشپزخانه' : 'گفت‌وگو با آشپزخانه امبر و بان'}
        aria-expanded={chatOpen}
        onClick={onToggleChat}
      >
        {chatOpen ? <X size={24} strokeWidth={2.2} /> : <ChatBubbleIcon />}
      </button>

      {/* Concierge Chat Popover */}
      {chatOpen && (
        <section
          role="dialog"
          aria-label="پشتیبانی آنلاین امبر و بان"
          className="fixed left-4 bottom-20 sm:left-8 sm:bottom-28 z-30 w-[min(360px,calc(100vw-32px))] rounded-2xl border border-[#F6EEDC]/15 bg-[#17130F] text-[#F6EEDC] shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#F6EEDC]/10">
            <div>
              <h2 className="text-base font-bold text-[#F6EEDC]">پشتیبانی امبر و بان</h2>
              <p className="text-xs text-[#F6EEDC]/65 mt-0.5">پاسخگویی سریع شعب تهران</p>
            </div>
            <button
              type="button"
              onClick={onCloseChat}
              aria-label="بستن پنجره گفت‌وگو"
              className="p-2 rounded-full text-[#F6EEDC]/70 hover:text-[#E3B23C] transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto p-4 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'guest' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-6 ${
                    msg.sender === 'guest'
                      ? 'bg-[#E3B23C] text-[#17130F] font-medium'
                      : 'bg-[#221C15] text-[#F6EEDC]/90 border border-[#F6EEDC]/10'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 pb-3 flex flex-wrap gap-1.5">
            {CONCIERGE_REPLIES.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSendChat(item.label, item.answer)}
                className="text-xs px-3 py-1.5 rounded-lg border border-[#E3B23C]/40 text-[#E3B23C] hover:bg-[#E3B23C]/15 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat(chatInput);
            }}
            className="flex items-center gap-2 p-3 border-t border-[#F6EEDC]/10 bg-[#110E09]"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="سؤال خود را بنویسید..."
              aria-label="متن پیام به پشتیبانی"
              className="flex-1 bg-transparent text-sm text-[#F6EEDC] placeholder:text-[#F6EEDC]/45 px-2 py-1.5 border-none focus:outline-none"
            />
            <button
              type="submit"
              aria-label="ارسال پیام"
              className="w-9 h-9 rounded-full bg-[#E3B23C] text-[#17130F] inline-flex items-center justify-center hover:bg-[#edc153] transition-colors cursor-pointer shrink-0"
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      {/* Navigation Drawer (Right side in RTL) */}
      {navOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-start bg-black/70 backdrop-blur-xs"
          onClick={onCloseNav}
        >
          <aside
            role="dialog"
            aria-label="منوی ناوبری و شعب"
            className="w-[min(380px,90vw)] h-full bg-[#15110C] border-l border-[#F6EEDC]/12 p-7 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#F6EEDC]/10">
                <span
                  className="text-2xl text-[#F6EEDC]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  امبر و بان
                </span>
                <button
                  type="button"
                  onClick={onCloseNav}
                  aria-label="بستن منو"
                  className="p-2 rounded-full text-[#F6EEDC]/75 hover:text-[#E3B23C] cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-7 space-y-2">
                <p className="text-xs font-bold text-[#E3B23C] mb-3">فصل‌های داستان</p>
                {[
                  { label: '۰۱. داستان اسمش برگر', target: 0 },
                  { label: '۰۲. ساختار لایه‌ها', target: 0.44 },
                  { label: '۰۳. منوی خانه', target: 0.92 },
                ].map((chapter) => (
                  <button
                    key={chapter.label}
                    type="button"
                    onClick={() => {
                      onCloseNav();
                      onJumpToProgress(chapter.target);
                    }}
                    className="w-full text-right py-3 px-3 rounded-lg text-lg text-[#F6EEDC] hover:bg-[#F6EEDC]/6 hover:text-[#E3B23C] transition-colors cursor-pointer block"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {chapter.label}
                  </button>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-[#F6EEDC]/10 space-y-4">
                <p className="text-xs font-bold text-[#E3B23C]">شعب تهران</p>
                {BRANCHES.map((branch) => (
                  <div key={branch.id} className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#F6EEDC]">
                      <MapPin size={14} className="text-[#E3B23C] shrink-0" />
                      <span>{branch.name}</span>
                    </div>
                    <p className="text-xs text-[#F6EEDC]/70 leading-6 pr-5">{branch.address}</p>
                    <div className="flex items-center gap-2 text-xs text-[#F6EEDC]/55 pr-5">
                      <Clock size={12} className="shrink-0" />
                      <span>{branch.hours}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#F6EEDC]/10 text-xs text-[#F6EEDC]/50">
              آشپزخانه اسمش‌برگر دست‌ساز امبر و بان — تهران
            </div>
          </aside>
        </div>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-40 flex items-start justify-center pt-24 px-4 bg-black/75 backdrop-blur-xs"
          onClick={onCloseSearch}
        >
          <div
            role="dialog"
            aria-label="جستجو در منوی امبر و بان"
            className="w-full max-w-xl rounded-2xl bg-[#16120D] border border-[#F6EEDC]/15 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#F6EEDC]/10">
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی برگر، پیش‌غذا یا نوشیدنی (مثلاً ترافل، بیکن)..."
                aria-label="جستجو در منو"
                className="flex-1 bg-transparent text-base text-[#F6EEDC] placeholder:text-[#F6EEDC]/45 focus:outline-none"
              />
              <button
                type="button"
                onClick={onCloseSearch}
                aria-label="بستن جستجو"
                className="p-2 rounded-full text-[#F6EEDC]/70 hover:text-[#E3B23C] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#F6EEDC]/8">
              {searchResults.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#F6EEDC]/65">
                  موردی با عبارت «{searchQuery}» یافت نشد.
                </div>
              ) : (
                searchResults.map((item) => {
                  const qty = cart[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#F6EEDC]/4 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-sm font-bold text-[#F6EEDC]">
                          <span>{item.name}</span>
                          <span className="text-xs font-normal text-[#F6EEDC]/50">
                            · {CATEGORY_LABELS[item.category]}
                          </span>
                        </div>
                        <p className="text-xs text-[#F6EEDC]/65 mt-1 leading-6">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="text-sm font-bold text-[#E3B23C] tabular-nums">
                          {formatToman(item.priceToman)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCart(item.id, 1)}
                          className="px-3 py-1.5 rounded-full border border-[#E3B23C] text-xs font-bold text-[#E3B23C] hover:bg-[#E3B23C] hover:text-[#17130F] transition-colors cursor-pointer"
                        >
                          {qty > 0 ? `در سبد (${toPersianDigits(qty)})` : 'افزودن'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Menu & Order Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/75 backdrop-blur-xs"
          onClick={onCloseMenu}
        >
          <aside
            role="dialog"
            aria-label="منوی خانه و سفارش آنلاین امبر و بان"
            className="w-[min(520px,100vw)] h-full bg-[#15110C] border-r border-[#F6EEDC]/12 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#F6EEDC]/10">
              <div>
                <p className="text-xs font-bold text-[#E3B23C]">منوی خانه امبر و بان</p>
                <h2
                  className="text-2xl text-[#F6EEDC] mt-1"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  سفارش آنلاین از آشپزخانه
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseMenu}
                aria-label="بستن منو"
                className="p-2 rounded-full text-[#F6EEDC]/75 hover:text-[#E3B23C] cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            {/* Category Tabs */}
            <div className="flex items-center gap-2 px-6 py-3.5 border-b border-[#F6EEDC]/10 bg-[#110E09]">
              {(['burgers', 'sides', 'drinks'] as MenuCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onChangeMenuCategory(cat);
                    setOrderCode(null);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    menuCategory === cat
                      ? 'bg-[#E3B23C] text-[#17130F]'
                      : 'text-[#F6EEDC]/75 hover:text-[#F6EEDC] hover:bg-[#F6EEDC]/8'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {orderCode ? (
                <div className="rounded-xl border border-[#E3B23C]/40 bg-[#1E1810] p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#E3B23C] text-[#17130F] inline-flex items-center justify-center mx-auto">
                    <Check size={24} strokeWidth={2.5} />
                  </div>
                  <h3
                    className="text-2xl text-[#F6EEDC]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    سفارش شما ثبت شد
                  </h3>
                  <p className="text-sm text-[#F6EEDC]/80 leading-7">
                    کد پیگیری: <strong className="text-[#E3B23C]">{orderCode}</strong>
                    <br />
                    سفارش شما هم‌اکنون در{' '}
                    {BRANCHES.find((b) => b.id === selectedBranch)?.name} روی صفحه داغ آماده
                    می‌شود.
                  </p>
                  <button
                    type="button"
                    onClick={() => setOrderCode(null)}
                    className="mt-2 px-5 py-2.5 rounded-full border border-[#E3B23C] text-sm font-bold text-[#E3B23C] hover:bg-[#E3B23C] hover:text-[#17130F] transition-colors cursor-pointer"
                  >
                    بازگشت به منو
                  </button>
                </div>
              ) : (
                filteredItems.map((item) => {
                  const qty = cart[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      className="pb-5 border-b border-[#F6EEDC]/8 last:border-b-0 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-[#F6EEDC]">{item.name}</h3>
                          <span className="text-xs text-[#F6EEDC]/50">· {item.weightOrSize}</span>
                          {item.tag && (
                            <span className="text-xs font-semibold text-[#E3B23C]">
                              · {item.tag}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#F6EEDC]/70 leading-6">{item.description}</p>
                        <p className="text-sm font-bold text-[#E3B23C] pt-1 tabular-nums">
                          {formatToman(item.priceToman)}
                        </p>
                      </div>

                      <div className="shrink-0 pt-1">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => onUpdateCart(item.id, 1)}
                            aria-label={`افزودن ${item.name} به سبد`}
                            className="px-4 py-2 rounded-full border border-[#E3B23C] text-xs font-bold text-[#E3B23C] hover:bg-[#E3B23C] hover:text-[#17130F] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            افزودن
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-2 rounded-full border border-[#E3B23C] px-2 py-1">
                            <button
                              type="button"
                              onClick={() => onUpdateCart(item.id, 1)}
                              aria-label={`افزایش تعداد ${item.name}`}
                              className="w-6 h-6 rounded-full text-[#E3B23C] hover:bg-[#E3B23C]/15 inline-flex items-center justify-center cursor-pointer"
                            >
                              <Plus size={14} />
                            </button>
                            <span className="text-xs font-bold text-[#F6EEDC] min-w-[1.25rem] text-center tabular-nums">
                              {toPersianDigits(qty)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateCart(item.id, -1)}
                              aria-label={`کاهش تعداد ${item.name}`}
                              className="w-6 h-6 rounded-full text-[#E3B23C] hover:bg-[#E3B23C]/15 inline-flex items-center justify-center cursor-pointer"
                            >
                              <Minus size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Checkout Footer */}
            {!orderCode && (
              <form
                onSubmit={handlePlaceOrder}
                className="px-6 py-4 border-t border-[#F6EEDC]/12 bg-[#110E09] space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor="branch-select" className="text-[#F6EEDC]/70 shrink-0">
                    شعبه ارسال:
                  </label>
                  <select
                    id="branch-select"
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="bg-[#1C1712] text-[#F6EEDC] border border-[#F6EEDC]/15 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                {cartSummary.count > 0 && (
                  <div>
                    <input
                      type="tel"
                      dir="ltr"
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (phoneError) setPhoneError('');
                      }}
                      placeholder="09123456789"
                      aria-label="شماره موبایل برای ثبت سفارش"
                      className="w-full bg-[#1C1712] border border-[#F6EEDC]/15 rounded-lg px-3 py-2 text-sm text-[#F6EEDC] placeholder:text-[#F6EEDC]/40 text-left"
                    />
                    {phoneError && (
                      <p className="text-xs text-[#f87171] mt-1">{phoneError}</p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#F6EEDC]/60">
                      جمع سبد ({toPersianDigits(cartSummary.count)} مورد)
                    </p>
                    <p className="text-base font-bold text-[#E3B23C] tabular-nums">
                      {formatToman(cartSummary.total)}
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={cartSummary.count === 0}
                    className="px-6 py-3 rounded-full bg-[#E3B23C] text-[#17130F] text-sm font-bold hover:bg-[#edc153] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                  >
                    ثبت سفارش
                  </button>
                </div>
              </form>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

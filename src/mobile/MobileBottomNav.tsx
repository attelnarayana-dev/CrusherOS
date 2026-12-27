type MobileBottomNavProps = {
  activeMenu: string;
  setActiveMenu: (menu: string) => void;
  onMore: () => void;
};

const items = [
  { label: "డాష్‌బోర్డ్", icon: "⌂" },
  { label: "ఉత్పత్తి", icon: "⚙" },
  { label: "అమ్మకాలు", icon: "₹" },
  { label: "ఖర్చులు", icon: "▣" },
];

export default function MobileBottomNav({
  activeMenu,
  setActiveMenu,
  onMore,
}: MobileBottomNavProps) {
  return (
    <nav className="crusher-mobile-bottom-nav">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          className={
            activeMenu === item.label
              ? "crusher-mobile-nav-item active"
              : "crusher-mobile-nav-item"
          }
          onClick={() => setActiveMenu(item.label)}
        >
          <span className="crusher-mobile-nav-icon">
            {item.icon}
          </span>
          <span>{item.label}</span>
        </button>
      ))}

      <button
        type="button"
        className="crusher-mobile-nav-item"
        onClick={onMore}
      >
        <span className="crusher-mobile-nav-icon">☰</span>
        <span>మరిన్ని</span>
      </button>
    </nav>
  );
}

import { supabase } from "../lib/supabase";

type MobileHeaderProps = {
  title: string;
  onMenuClick: () => void;
};

export default function MobileHeader({
  title,
  onMenuClick,
}: MobileHeaderProps) {

  async function handleLogout() {
    const confirmed = window.confirm("లాగ్ అవుట్ చేయాలా?");

    if (!confirmed) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error);
      alert("Logout failed. Please try again.");
      return;
    }

    // Do not depend on page refresh
    window.location.href = "/";
  }

  return (
    <header className="crusher-mobile-header">

      {/* MENU */}
      <button
        type="button"
        className="crusher-mobile-menu-button"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        ☰
      </button>

      {/* TITLE */}
      <div className="crusher-mobile-header-title">

        <div className="crusher-mobile-logo">
          CrusherOS
        </div>

        <div className="crusher-mobile-page-title">
          {title}
        </div>

      </div>

      {/* LOGOUT */}
      <button
        type="button"
        className="crusher-mobile-logout"
        onClick={handleLogout}
        aria-label="Logout"
        title="Logout"
      >
        ↪
      </button>

    </header>
  );
}

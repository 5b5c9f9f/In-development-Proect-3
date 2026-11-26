import './Sidebar.css';
import { useState, useEffect } from 'react';
import { NavLink, useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Sidebar() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const currentCategory = searchParams.get("category") || "all";

  const [openCategories, setOpenCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const WP_URL = "http://localhost:8080";

  // 1. Загружаем структуру меню и счетчики с сервера
  useEffect(() => {
    const fetchSidebar = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${WP_URL}/wp-json/custom/v1/sidebar`);
        if (res && res.data) {
          setMenuItems(res.data.menuItems || []);
          setTotalCount(res.data.totalCount || 0);
        }
      } catch (err) {
        console.error("Ошибка загрузки меню сайдбара:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSidebar();
  }, []);

  // 2. Авто-раскрытие нужного меню (срабатывает при смене категории ИЛИ после загрузки меню с сервера)
  useEffect(() => {
    if (currentCategory === "all" || menuItems.length === 0) {
      if (currentCategory === "all") setOpenCategories([]);
      return;
    }

    const parentItem = menuItems.find(
      (item) =>
        item.slug === currentCategory ||
        (item.subItems && item.subItems.some((sub) => sub.slug === currentCategory))
    );

    if (parentItem) {
      setOpenCategories((prev) => {
        if (prev.includes(parentItem.slug)) return prev;
        return [...prev, parentItem.slug];
      });
    }
  }, [currentCategory, menuItems]);

  const toggleCategory = (slug, e) => {
    e.preventDefault();
    e.stopPropagation();

    if (openCategories.includes(slug)) {
      setOpenCategories(openCategories.filter((item) => item !== slug));
    } else {
      setOpenCategories([...openCategories, slug]);
    }
  };

  return (
    <aside className="catalog-sidebar">
      <div className="sidebar-filter-title">
        <span className="filter-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
            <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
            <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
            <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" />
            <line x1="17" y1="16" x2="23" y2="16" />
          </svg>
        </span>
        Фильтры <span className="total-count">{loading ? "..." : `${totalCount} товаров`}</span>
      </div>

      {loading ? (
        <div style={{ padding: "15px", color: "#888" }}>Загрузка категорий...</div>
      ) : (
        <ul className="sidebar-menu">
          {menuItems.map((item) => {
            const isCurrentOpen = openCategories.includes(item.slug);
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const isParentActive = currentCategory === item.slug;

            return (
              <li key={item.slug} className="sidebar-menu-item">
                <div className="sidebar-link-wrapper">
                  <button
                    type="button"
                    className={`sidebar-link ${isParentActive ? 'active' : ''} ${item.isRed ? 'red-link' : ''}`}
                    onClick={(e) => {
                      if (hasSubItems) {
                        toggleCategory(item.slug, e);
                      }
                      navigate(`/Shop?category=${item.slug}`);
               
                    }}
                  >
                    <span className="link-text">
                      {item.name} <span className="item-count">{item.count}</span>
                    </span>
                    {hasSubItems && (
                      <span className="plus-minus-icon">
                        {isCurrentOpen ? '—' : '+'}
                      </span>
                    )}
                  </button>
                </div>

                {hasSubItems && (
                  <ul className={`sidebar-submenu ${isCurrentOpen ? 'open' : ''}`}>
                    {item.subItems.map((subItem) => (
                      <li key={subItem.slug} className="sidebar-submenu-item">
                        <NavLink
                          to={`/Shop?category=${subItem.slug}`}
                          className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
                        >
                          {subItem.name} <span className="item-count">{subItem.count}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}

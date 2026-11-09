import './Sidebar.css'
import { useState, useEffect } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';

export default function Sidebar() {
  const [searchParams] = useSearchParams();
  const currentCategory = searchParams.get("category") || "all";

  const [openCategories, setOpenCategories] = useState([]);

  const menuItems = [
    { 
      name: 'НОВИНКИ', 
      slug: 'new', 
      count: 524,
      subItems: [
        { name: 'Одежда', slug: 'new-clothes', count: 409 },
        { name: 'Обувь', slug: 'new-shoes', count: 67 },
        { name: 'Аксессуары', slug: 'new-accessories', count: 35 },
      ]
    },
    { 
      name: 'ХИТЫ ПРОДАЖ', 
      slug: 'hits', 
      count: 46,
      subItems: [
        { name: 'Бестселлеры недели', slug: 'hits-week', count: 20 },
        { name: 'Топ по отзывам', slug: 'hits-rating', count: 26 },
      ]
    },
    { 
      name: 'ОДЕЖДА', 
      slug: 'clothes', 
      count: 1109,
      subItems: [
        { name: 'Платья и сарафаны', slug: 'dresses', count: 412 },
        { name: 'Топы и футболки', slug: 'tops', count: 215 },
        { name: 'Брюки и джинсы', slug: 'pants', count: 198 },
        { name: 'Верхняя одежда', slug: 'outerwear', count: 180 },
      ]
    },
    { 
      name: 'ОБУВЬ', 
      slug: 'obuv', 
      count: 199,
      subItems: [
        { name: 'Туфли и лоферы', slug: 'shoes-flat', count: 84 },
        { name: 'Кроссовки и кеды', slug: 'sneakers', count: 65 },
        { name: 'Ботильоны и сапоги', slug: 'boots', count: 50 },
      ]
    },
    { 
      name: 'АКСЕССУАРЫ', 
      slug: 'accessories', 
      count: 71,
      subItems: [
        { name: 'Сумки и клатчи', slug: 'bags', count: 42 },
        { name: 'Бижутерия', slug: 'jewelry', count: 19 },
        { name: 'Головные уборы', slug: 'hats', count: 10 },
      ]
    },
    { 
      name: 'SALE', 
      slug: 'sale', 
      count: 790, 
      isRed: true,
      subItems: [
        { name: 'Одежда со скидкой', slug: 'sale-clothes', count: 530 },
        { name: 'Обувь со скидкой', slug: 'sale-shoes', count: 180 },
      ]
    },
  ];

  // Умное открытие только при наличии активного подпункта
    // Умное авто-раскрытие нужного меню при клике из Хедера или Сайдбара
  useEffect(() => {
    if (currentCategory === "all") {
      setOpenCategories([]);
      return;
    }

    // Ищем, является ли текущая категория ГЛАВНЫМ разделом или ПОДПУНКТОМ
    const parentItem = menuItems.find(item => 
      item.slug === currentCategory || 
      (item.subItems && item.subItems.some(sub => sub.slug === currentCategory))
    );
    
    // Если нашли родительский раздел, добавляем его в список открытых
    if (parentItem) {
      setOpenCategories(prev => {
        // Если этот раздел уже открыт, не перезаписываем состояние, чтобы не было багов
        if (prev.includes(parentItem.slug)) return prev;
        return [...prev, parentItem.slug];
      });
    }
  }, [currentCategory]);


  const toggleCategory = (slug, e) => {
    e.preventDefault();
    e.stopPropagation();

    if (openCategories.includes(slug)) {
      setOpenCategories(openCategories.filter(item => item !== slug));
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
        Фильтры <span className="total-count">551 товаров</span>
      </div>
      
      <ul className="sidebar-menu">
        {menuItems.map((item, index) => {
          const isCurrentOpen = openCategories.includes(item.slug);
          const hasSubItems = item.subItems && item.subItems.length > 0;
          const isParentActive = currentCategory === item.slug;

          return (
            <li key={index} className="sidebar-menu-item">
              <div className="sidebar-link-wrapper">
                <button
                  type="button"
                  className={`sidebar-link ${isParentActive ? 'active' : ''} ${item.isRed ? 'red-link' : ''}`}
                  onClick={(e) => {
                    if (hasSubItems) {
                      toggleCategory(item.slug, e);
                    } else {
                      window.history.pushState({}, '', `/Shop?category=${item.slug}`);
                      const navEvent = new PopStateEvent('popstate');
                      window.dispatchEvent(navEvent);
                    }
                  }}
                >
                  <span className="link-text">
                    {item.name} <span className="item-count">{item.count}</span>
                  </span>
                  <span className="plus-minus-icon" onClick={(e) => hasSubItems && toggleCategory(item.slug, e)}>
                    {isCurrentOpen ? '—' : '+'}
                  </span>
                </button>
              </div>

              {hasSubItems && (
                <ul className={`sidebar-submenu ${isCurrentOpen ? 'open' : ''}`}>
                  {item.subItems.map((subItem, subIndex) => (
                    <li key={subIndex} className="sidebar-submenu-item">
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
    </aside>
  );
}


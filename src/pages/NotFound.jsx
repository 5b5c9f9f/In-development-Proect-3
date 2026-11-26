import StateMessage from "../components/StateMessage";
import "./NotFound.css";

export default function NotFound() {
  return (
    <div className="not-found">
      <StateMessage
        icon="search"
        eyebrow="404"
        title="Страница не найдена"
        text="Возможно, страница была удалена или вы перешли по устаревшей ссылке. Вернитесь на главную или посмотрите каталог."
        action={{ label: "На главную", to: "/" }}
        secondaryAction={{ label: "В каталог", to: "/Shop" }}
      />
    </div>
  );
}

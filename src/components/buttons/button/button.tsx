import { IconProp } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./button.module.scss";

interface Ibutton {
  text: string;
  onClick: () => void;
  icon?: IconProp;
  hover?: boolean;
  className?: any;
}

export default function Button(props: Ibutton) {
  return (
    <button
      onClick={props.onClick}
      className={`${styles.button} ${props.hover && styles.buttonHover} ${props.className ?? ''}`}
    >
      {props.icon && <FontAwesomeIcon icon={props.icon} />} {props.text}
    </button>
  );
}

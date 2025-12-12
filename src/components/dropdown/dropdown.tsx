import { IconProp } from "@fortawesome/fontawesome-svg-core";
import styles from "./dropdown.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface Iitem {
  isRed?: boolean;
  text: string;
  onClick: () => void;
}

interface Idropdown {
  isOpen: boolean;
  values: Iitem[];
}

export default function Dropdown(props: Idropdown) {
  return (
    <div
      className={`${styles.dropdown} ${props.isOpen && styles.dropdownOpen}`}
    >
      {props.values.map((item, index) => {
        return (
          <div
            key={index}
            className={`${styles.item} ${item.isRed == true && styles.itemRed}`}
            onClick={item.onClick}
          >
            {item.text}
          </div>
        );
      })}
    </div>
  );
}

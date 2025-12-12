import { IconProp } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./roundButton.module.scss";

interface IroundButton {
  onClick: () => void;
  icon: IconProp;
}

export default function RoundButton(props: IroundButton) {
  return (
    <button onClick={props.onClick} className={styles.roundButton}>
      <FontAwesomeIcon icon={props.icon}/>
    </button>
  );
}

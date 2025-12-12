import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./confirmModal.module.scss";
import { IconProp } from "@fortawesome/fontawesome-svg-core";

interface IconfirmModal {
  isModalOpen: boolean;

  icon: IconProp;
  title: string;
  subtitle?: string;

  colorTheme: "red" | "green";

  titleButton: string;
  onClick: () => void;
  onCancel: () => void;
}

export default function ConfirmModal(props: IconfirmModal) {
  return (
    <div
      className={`${styles.modalContainer} ${
        !props.isModalOpen && styles.modalClosed
      }`}
    >
      <div onClick={(e)=>{e.stopPropagation()}} className={styles.modal}>
        <div
          className={`${styles.modalIcon} ${
            props.colorTheme == "red" && styles.modalIconRed
          }`}
        >
          <FontAwesomeIcon icon={props.icon} />
        </div>
        <div className={styles.modalHeader}>
          <h6>{props.title}</h6>
          {props.subtitle && <p>{props.subtitle}</p>}
        </div>
        <div className={styles.buttons}>
          <button
            className={`${styles.buttonAction} ${
              props.colorTheme == "red" && styles.buttonActionRed
            }`}
            onClick={props.onClick}
          >
            {props.titleButton}
          </button>
          <button className={styles.buttonCancel} onClick={props.onCancel}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

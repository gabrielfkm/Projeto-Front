import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./alert.module.scss";
import { faClose } from "@fortawesome/free-solid-svg-icons";
import { AlertType } from "@/utils/interfaces";
import { useEffect } from "react";

interface IAlert {
  isShow: boolean;
  text: string;
  type: AlertType;
  onClose: () => void;

  left?: boolean;
}

export default function Alert(props: IAlert) {
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      props.onClose();
    }, 5000);

    return () => clearTimeout(timeoutId);
  }, [props]);

  return (
    <div
      className={`${styles.alertContainer} ${
        !props.isShow && styles.alertClosed
      }`}
    >
      <div
        className={`${styles.alert} ${
          props.type == AlertType.success && styles.alertSuccess
        } ${props.type == AlertType.warning && styles.alertWarning} ${
          props.type == AlertType.error && styles.alertError
        } ${props.left == true && styles.alertLeft}`}
      >
        <p>{props.text}</p>
        <FontAwesomeIcon
          className={styles.buttonClose}
          onClick={props.onClose}
          icon={faClose}
        />
      </div>
    </div>
  );
}

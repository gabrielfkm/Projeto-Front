import { ReactNode } from "react";
import styles from "./modal.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";

interface Imodal {
  isShow: boolean;
  closeFilter: ()=> void;

  title: string;
  subtitle?: string;

  body: ReactNode[];

  buttonText1: string;
  buttonAction1: () => void;
  buttonText2?: string;
  buttonAction2?: () => void;
}

export default function Modal(props: Imodal) {
  return (
    <>
      {props.isShow ? (
        <div className={styles.modalContainer}>
          <div className={styles.modal}>
            <div className={styles.modalHead}>
              <div className={styles.title}>
              <h6>{props.title}</h6>
              {props.subtitle && <p>{props.subtitle}</p>}
              </div>
              <FontAwesomeIcon onClick={props.closeFilter} icon={faClose} />
            </div>
            <div className={styles.modalBody}>{props.body}</div>
            <div className={styles.modalButtons}>
              <button className={styles.button1} onClick={props.buttonAction1}>
                {props.buttonText1}
              </button>
              {props.buttonText2 && props.buttonAction2 && (
                <button
                  className={styles.button2}
                  onClick={props.buttonAction2}
                >
                  {props.buttonText2}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div></div>
      )}
    </>
  );
}

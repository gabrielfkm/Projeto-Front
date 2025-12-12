/* eslint-disable @next/next/no-img-element */
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./call.module.scss";
import { faComments as faComments2 } from "@fortawesome/free-solid-svg-icons";
import { faComments } from "@fortawesome/free-regular-svg-icons";
import { formatDate } from "@/utils/functions";
import { IcallImage, Icomment } from "@/utils/interfaces";
import { useState } from "react";

interface IuserCallType {
  onClick: () => void;
  id: number;
  images: IcallImage | null;
  title: string;
  description: string;
  date: string;
  status: string | null;
  isActived: boolean;
  justification: string | null | undefined;
  numberUnseenComments: number | undefined;
}

export default function Call(props: IuserCallType) {
  const [loading, setLoading] = useState(true);
  
  return (
    <>
      <div
        className={`${styles.container} ${
          props.isActived == false && styles.callDisabled
        }`}
      >
        <div>
          <div
            onClick={props.isActived == false ? () => {} : props.onClick}
            className={styles.callContainer}
          >
            <div className={styles.callImage}>
              {props.images != null && (
                <div className={loading ? `${styles.loader}` : ""}>
                  <div
                    className={loading ? `${styles.loaderReload}` : ""}
                  ></div>
                  <img
                    className={loading ? `${styles.loaderImage}` : ""}
                    src={`http://localhost:8080${props.images.path}`}
                    alt=""
                    onLoad={() => setLoading(false)}
                  />
                </div>
              )}
            </div>
            <div className={styles.callData}>
              <h6 className={styles.title}>{props.title}</h6>
              <p className={styles.description}>{props.description}</p>
              <p className={styles.date}>Postado em {formatDate(props.date)}</p>
            </div>
            <div className={styles.callClassification}>
              <div
                className={`${styles.buttonStatus} ${
                  props.status == "Pendente"
                    ? styles.s1
                    : props.status == "Em andamento"
                    ? styles.s2
                    : props.status == "Concluído" || props.status == "Concluido"
                    ? styles.s3
                    : styles.s4
                }`}
              >
                {props.status == null ? "Criado" : props.status}
              </div>
            </div>
            <div className={styles.comments}>
              {props.numberUnseenComments == undefined ||
              props.numberUnseenComments == 0 ? (
                <div className={styles.noHasComment}>
                  <FontAwesomeIcon icon={faComments} />
                </div>
              ) : (
                <div className={styles.hasComments}>
                  <div className={styles.numberComments}>
                    {props.numberUnseenComments < 100
                      ? props.numberUnseenComments
                      : "!!"}
                  </div>
                  <FontAwesomeIcon icon={faComments2} />
                </div>
              )}
            </div>
          </div>
          {props.isActived == false && (
            <p className={styles.callDisabledMessage}>
              {" "}
              {props.justification != null
                ? props.justification
                : "Chamada deletada pelo administrador"}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

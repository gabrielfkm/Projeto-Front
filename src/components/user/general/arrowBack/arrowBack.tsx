import styles from "./arrowBack.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";
import { ReactNode } from "react";
import { useRouter } from "next/router";

interface IarrowBack {
  title: string;

  actions?: ReactNode;
}

export default function ArrowBack(props: IarrowBack) {
  const router = useRouter();

  return (
    <div className={styles.arrowBack}>
      <div className={styles.arrowHeader}>
        <FontAwesomeIcon className={styles.arrowIcon} onClick={() =>{
          router.back();
        }} icon={faChevronLeft} />
        <p>{props.title}</p>
      </div>
      <div className={styles.arrowActions}>{props.actions ?? <div></div>}</div>
    </div>
  );
}

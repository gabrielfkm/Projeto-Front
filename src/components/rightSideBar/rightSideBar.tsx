import { MutableRefObject, useState } from "react";
import styles from "./rightSideBar.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare } from "@fortawesome/free-regular-svg-icons";
import {
  faArrowRightFromBracket,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { decodeToken, getLocalStorage } from "@/utils/functions";
import { useRouter } from "next/router";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";

interface IrightSideBar {
  urlEdit: string;
  onClose: () => void;
}

export default function RightSideBar(props: IrightSideBar) {
  const router = useRouter();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const onLogout = () => {
    setIsModalOpen(true);
  };

  const onLogoutConfirm = () => {
    localStorage.removeItem("infr_remember");
    router.push("/login");
  };

  const onEdit = () => {
    router.push(props.urlEdit);
  };

  let userName = decodeToken(getLocalStorage("infr_token") ?? "")?.name;

  if (userName?.split(" ").length == 1) {
    if (props.urlEdit.includes("admin")) {
      userName = "Coordenadoria de Infraestutura";
    }else{
      userName = "User Name";
    }
  }

  return (
    <>
      <ConfirmModal
        isModalOpen={isModalOpen}
        icon={faArrowRightFromBracket}
        colorTheme="green"
        title="Tem certeza que deseja sair?"
        titleButton="Sim"
        onClick={onLogoutConfirm}
        onCancel={() => {
          setIsModalOpen(false);
        }}
      />
      <div className={styles.container}>
        <div className={styles.buttonClose} onClick={props.onClose}>
          <FontAwesomeIcon className={styles.icon} icon={faXmark} />
        </div>
        <div className={styles.userCircle}>
          {userName != undefined
            ? userName.split(" ")[0][0].toUpperCase() +
              "." +
              userName.split(" ")[1][0].toUpperCase()
            : "N.O"}
        </div>
        <div className={styles.userName}>
          <p>{userName ?? ""}</p>
        </div>
        <div className={styles.options}>
          <div onClick={onEdit}>
            <FontAwesomeIcon className={styles.icon} icon={faPenToSquare} />
            <p>Editar</p>
          </div>
          <div onClick={onLogout}>
            <FontAwesomeIcon
              className={styles.icon}
              icon={faArrowRightFromBracket}
            />
            <p>Sair</p>
          </div>
        </div>
      </div>
    </>
  );
}

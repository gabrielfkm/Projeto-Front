import Link from "next/link";
import styles from "./sideBar.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleUser,
  faFileLines,
  faHome,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { useRouter } from "next/router";
import { faArrowRightFromBracket } from "@fortawesome/free-solid-svg-icons/faArrowRightFromBracket";
import { useEffect, useRef, useState } from "react";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";

interface IsideBar {
  originPage: String | null;
}

export default function SideBar(props: IsideBar) {
  const router = useRouter();
  const modalRef = useRef(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const onLogout = () => {
    setIsModalOpen(true);
  };

  const onLogoutConfirm = () => {
    localStorage.removeItem("infr_remember");
    router.push("/login");
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !(modalRef.current as any).contains(event.target)) {
      setIsModalOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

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
      <div ref={modalRef} className={styles.sideBarContainer}>
        <Link
          className={`${
            (router.asPath == "/admin" ||
              (router.asPath == "/admin/callDetails" &&
                (props.originPage == null || props.originPage == "admin"))) &&
            styles.active
          }`}
          href="/admin"
        >
          <FontAwesomeIcon icon={faHome} />
          <p>Início</p>
        </Link>
        <Link
          className={`${
            (router.asPath == "/admin/bulletin" ||
              ((router.asPath == "/admin/addBulletin" ||
                router.asPath == "/admin/editBulletin" ||
                router.asPath == "/admin/bulletinDetails") &&
                props.originPage == "bulletin")) &&
            styles.active
          }`}
          href="/admin/bulletin"
        >
          <FontAwesomeIcon icon={faFileLines} />
          <p>Boletim</p>
        </Link>
        <Link
          className={`${
            (router.asPath == "/admin/completed" ||
              (router.asPath == "/admin/callDetails" &&
                props.originPage == "completed")) &&
            styles.active
          }`}
          href="/admin/completed"
        >
          <FontAwesomeIcon icon={faCircleCheck} />
          <p>Concluídos</p>
        </Link>
        <Link
          className={`${
            (router.asPath == "/admin/deleted" ||
              (router.asPath == "/admin/callDetails" &&
                props.originPage == "deleted")) &&
            styles.active
          }`}
          href="/admin/deleted"
        >
          <FontAwesomeIcon icon={faTrash} />
          <p>Excluidos</p>
        </Link>
        <Link
          className={`${
            (router.asPath == "/admin/profile" ||
              router.asPath == "/admin/addAdmin") &&
            styles.active
          }`}
          href="/admin/profile"
        >
          <FontAwesomeIcon icon={faCircleUser} />
          <p>Perfil</p>
        </Link>
        <Link onClick={onLogout} href="">
          <FontAwesomeIcon icon={faArrowRightFromBracket} />
          <p>Sair</p>
        </Link>
      </div>
    </>
  );
}

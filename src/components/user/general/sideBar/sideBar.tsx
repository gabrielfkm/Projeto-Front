import Link from "next/link";
import styles from "./sideBar.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleUser,
  faFileLines,
  faHome,
} from "@fortawesome/free-solid-svg-icons";
import { useRouter } from "next/router";
import { faArrowRightFromBracket } from "@fortawesome/free-solid-svg-icons/faArrowRightFromBracket";
import { useEffect, useRef, useState } from "react";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";

export default function SideBar() {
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
            (router.asPath == "/user" ||
            router.asPath == "/user/callDetails" ||
            router.asPath == "/user/addCall") &&
            styles.active
          }`}
          href="/user"
        >
          <FontAwesomeIcon icon={faHome} />
          <p>Início</p>
        </Link>
        <Link
          className={`${
            (router.asPath == "/user/bulletin" ||
            router.asPath == "/user/addBulletin" ||
            router.asPath == "/user/editBulletin" ||
            router.asPath == "/user/bulletinDetails") &&
            styles.active
          }`}
          href="/user/bulletin"
        >
          <FontAwesomeIcon icon={faFileLines} />
          <p>Boletim</p>
        </Link>
        <Link
          className={`${
            (router.asPath == "/user/profile" ||
              router.asPath == "/user/editUser") &&
            styles.active
          }`}
          href="/user/profile"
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

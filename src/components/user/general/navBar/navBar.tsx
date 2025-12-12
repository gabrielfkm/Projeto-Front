import Image from "next/image";
import Logo from "@/assets/logo2.svg";
import styles from "./navBar.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightFromBracket,
  faCircleUser,
} from "@fortawesome/free-solid-svg-icons";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import { decodeToken, getLocalStorage, isAuthUser } from "@/utils/functions";

export default function NabBar() {
  const router = useRouter();
  const dropdownRef = useRef(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [user, setUser] = useState({
    name: "Nome do usuário",
    email: "Email do usuário",
  });

  useEffect(() => {
    if (isAuthUser()) {
      setUser({
        name: decodeToken(getLocalStorage("infr_token") ?? '')?.name ?? "Nome do usuário",
        email: decodeToken(getLocalStorage("infr_token") ?? '')?.sub ?? "Email do usuário",
      });
    }
  }, [router]);

  const onLogout = () => {
    setIsModalOpen(true);
  };

  const onLogoutConfirm = () => {
    router.push("/login");
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !(dropdownRef.current as any).contains(event.target)
    ) {
      setIsDropdownOpen(false);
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
      <div className={`${styles.navBarContainer} ${styles.navInvisible}`}>
        <Logo />
        <div className={styles.navBarUser}>
          <div className={styles.navBarTitle}>
            <h6>{user.name}</h6>
            <p>{user.email}</p>
          </div>
          <FontAwesomeIcon
            onClick={(e) => {
              setIsDropdownOpen(!isDropdownOpen);
              e.stopPropagation();
            }}
            icon={faCircleUser}
          />
          <div
            ref={dropdownRef}
            className={`${styles.dropdown} ${
              isDropdownOpen && styles.dropdownOpen
            }`}
          >
            <div
              onClick={() => {
                router.push("/admin/profile");
              }}
              className={styles.dropdownItem}
            >
              Editar
            </div>
            <div onClick={onLogout} className={styles.dropdownItem}>
              <FontAwesomeIcon icon={faArrowRightFromBracket} /> Sair
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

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
import RightSideBar from "@/components/rightSideBar/rightSideBar";

interface InavBar {
  isMobileVisible?: boolean;
}

export default function NabBar(props: InavBar) {
  const router = useRouter();
  const sideBarRef = useRef(null);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);

  const handleClickOutside = (event: MouseEvent) => {
    if (
      sideBarRef.current &&
      !(sideBarRef.current as any).contains(event.target)
    ) {
      setIsSideBarOpen(false);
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
      <div
        className={`${styles.navBarContainer} ${
          props.isMobileVisible == false && styles.navInvisible
        }`}
      >
        <Logo />
        <div className={styles.navBarUser}>
          <div className={styles.navBarTitle}>
            <h6>Coordenadoria de Infraestrutura</h6>
          </div>
          <FontAwesomeIcon
            onClick={(e) => {
              e.stopPropagation();
              setIsSideBarOpen(true);
            }}
            icon={faCircleUser}
          />
        </div>
      </div>
      {isSideBarOpen && (
        <div ref={sideBarRef}>
          <RightSideBar
            urlEdit="/admin/profile"
            onClose={() => {
              setIsSideBarOpen(false);
            }}
          />
        </div>
      )}
    </>
  );
}

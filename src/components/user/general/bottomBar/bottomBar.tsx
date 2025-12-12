import Link from "next/link";
import styles from "./bottomBar.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleUser,
  faFileLines,
  faHome,
} from "@fortawesome/free-solid-svg-icons";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import RightSideBar from "@/components/rightSideBar/rightSideBar";

export default function BottomBar() {
  const router = useRouter();
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);

  const sideBarRef = useRef(null);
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
      <div className={styles.bottomBarContainer}>
        <Link
          className={`${styles.link} ${
            router.asPath == "/user" && styles.active
          }`}
          href="/user"
        >
          <FontAwesomeIcon icon={faHome} size="lg" />
          <p>Início</p>
        </Link>
        <Link
          className={`${styles.link} ${
            router.asPath == "/user/bulletin" && styles.active
          }`}
          href="/user/bulletin"
        >
          <FontAwesomeIcon icon={faFileLines} size="lg" />
          <p>Boletim</p>
        </Link>
        <div
          onClick={(e) => {
            e.stopPropagation();
            setIsSideBarOpen(true);
          }}
          className={`${styles.link} ${
            router.asPath == "/user/profile" && styles.active
          }`}
        >
          <FontAwesomeIcon icon={faCircleUser} size="lg" />
          <p>Perfil</p>
        </div>
      </div>
      {isSideBarOpen && (
        <div ref={sideBarRef}>
          <RightSideBar
            urlEdit="/user/profile"
            onClose={() => {
              setIsSideBarOpen(false);
            }}
          />
        </div>
      )}
    </>
  );
}

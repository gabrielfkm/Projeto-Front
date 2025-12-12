import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./bulletinItem.module.scss";
import {
  faEllipsisVertical,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import Dropdown from "../../dropdown/dropdown";
import { useEffect, useRef, useState } from "react";
import { useData } from "@/dataProvider";
import { useRouter } from "next/router";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import { AlertType } from "@/utils/interfaces";
import { formatDate } from "@/utils/functions";
import Alert from "@/components/alert/alert";
import { deleteBulletin } from "@/utils/requesters/admin/requester";

interface Ibulletin {
  id: number;
  onClick: () => void;
  date: string;
  title: string;
  description: string;

  noMore?: boolean;
  onUpdate: () => void;
}

export default function BulletinItem(props: Ibulletin) {
  const router = useRouter();
  const dropdownRef = useRef(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

  const { setGlobalEditBulletin } = useData();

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

  const onEdit = () => {
    setGlobalEditBulletin({
      id: props.id,
      title: props.title,
      description: props.description,
    });
    router.push("/admin/editBulletin");
  };
  const onDelete = () => {
    setIsModalOpen(true);
  };

  const confirmDelete = () => {
    deleteBulletin(props.id).then((response) => {
      setIsModalOpen(false);
      setAlertMessage(response.message);
      if (response.success) {
        setAlertSuccess(true);
      } else {
        setAlertError(true);
      }
      setTimeout(() => {
        props.onUpdate();
      }, 1500);
    });
  };

  return (
    <>
      <ConfirmModal
        isModalOpen={isModalOpen}
        icon={faTrashCan}
        title="Tem certeza que deseja excluir?"
        subtitle="Esta ação nao poderá ser desfeita"
        colorTheme="red"
        titleButton="Excluir"
        onClick={confirmDelete}
        onCancel={() => {
          setIsModalOpen(false);
        }}
      />
      <Alert
        isShow={alertError}
        text={alertMessage}
        type={AlertType.error}
        onClose={() => {
          setAlertError(false);
        }}
      />
      <Alert
        isShow={alertSuccess}
        text={alertMessage}
        type={AlertType.success}
        onClose={() => {
          setAlertSuccess(false);
        }}
      />
      <div
        ref={dropdownRef}
        onClick={props.onClick}
        className={styles.bulletinContainer}
      >
        <div className={styles.bulletinUser}>
          <div className={styles.bulletinUserElipses}>CI</div>
          <div className={styles.bulletinUserData}>
            <h6>Coordenadoria de infraestrutura</h6>
            <p>Postado em {formatDate(props.date)}</p>
          </div>
        </div>
        <div className={styles.bulletinData}>
          <p>
            <span>{props.title} - </span> {props.description}
          </p>
        </div>
        <div
          onClick={(e) => {
            setIsDropdownOpen(!isDropdownOpen);
            e.stopPropagation();
          }}
          className={`${styles.bulletinMore} ${
            props.noMore == true && styles.noMore
          }`}
        >
          <FontAwesomeIcon icon={faEllipsisVertical} />
          <Dropdown
            isOpen={isDropdownOpen}
            values={[
              {
                text: "Editar",
                onClick: onEdit,
              },
              {
                isRed: true,
                text: "Excluir",
                onClick: onDelete,
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}

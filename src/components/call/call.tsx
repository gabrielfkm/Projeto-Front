/* eslint-disable @next/next/no-img-element */
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./call.module.scss";
import {
  faBoxOpen,
  faEllipsisVertical,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import Dropdown from "../dropdown/dropdown";
import { useEffect, useRef, useState } from "react";
import ConfirmModal from "../modals/confirmModal/confirmModal";
import Modal from "../modals/modal/modal";
import Select from "../forms/select/select";
import SelectInput from "../forms/selectInput/selectInput";
import { AlertType, IcallImage, Iclassification } from "@/utils/interfaces";
import { formatDate, normalize } from "@/utils/functions";
import TextArea from "../forms/textArea/textArea";
import Alert from "../alert/alert";
import {
  activeCall,
  addCategory,
  addClassification,
  addTeam,
  disableCall,
  listFilterOptions,
} from "@/utils/requesters/admin/requester";

interface IcallType {
  id: number;
  images: IcallImage | null;
  title: string;
  description: string;
  userName: string;
  date: string;
  category: string | null;
  priority: string | null;
  status: string | null;
  team: string | null;
  active: boolean | null;

  onClick: () => void;
  onUpdate: () => void;
}

export default function Call(props: IcallType) {
  const [loading, setLoading] = useState(true);

  const dropdownRef = useRef(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReopenModel, setIsReopenModel] = useState(false);
  const [isModalAddJustifyOpen, setIsModalAddJustifyOpen] = useState(false);

  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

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

  const onDelete = () => {
    setIsModalOpen(true);
  };

  const onReopen = () => {
    setIsReopenModel(true);
  }

  const confirmDelete = () => {
    setIsModalOpen(false);
    setIsModalAddJustifyOpen(true);
  };

  const confirmReopen = () => {
     activeCall(props.id).then((response) => {
      setIsReopenModel(false);
      if (response.success) {
        setAlertSuccess(true);
        setAlertMessage(response.message);
      } else {
        setAlertError(true);
        setAlertMessage(response.message);
      }
      setTimeout(() => {
        props.onUpdate();
      }, 1500);
    });
  };

  const [justifyValue, setJustifyValue] = useState("");

  const deleteCall = () => {
    disableCall(props.id, justifyValue).then((response) => {
      setIsModalAddJustifyOpen(false);
      if (response.success) {
        setAlertSuccess(true);
        setAlertMessage(response.message);
      } else {
        setAlertError(true);
        setAlertMessage(response.message);
      }
      setTimeout(() => {
        props.onUpdate();
      }, 1500);
    });
  };

  /* Classifiação da chamada */
  const [isModalOpenEditClassification, setIsModalOpenEditClassification] =
    useState(false);
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState<Iclassification>();
  const [category, setCategory] = useState<Iclassification>();
  const [newCategory, setNewCategory] = useState("");
  const [team, setTeam] = useState<Iclassification>();
  const [newTeam, setNewTeam] = useState("");

  const [isValidPriority, setIsValidPriority] = useState(true);
  const [isValidStatus, setIsValidStatus] = useState(true);
  const [isValidCategory, setIsValidCategory] = useState(true);
  const [isValidNewCategory, setIsValidNewCategory] = useState(true);
  const [isValidTeam, setIsValidTeam] = useState(true);
  const [isValidNewTeam, setIsValidNewTeam] = useState(true);

  const [statusList, setStatusList] = useState<Iclassification[]>([]);
  const [priorityList, setPriorityList] = useState<string[]>([]);
  const [categoryList, setCategoryList] = useState<Iclassification[]>([]);
  const [teamList, setTeamList] = useState<Iclassification[]>([]);

  useEffect(() => {
    listFilterOptions().then((response) => {
      if (response.success) {
        setStatusList(response.filters.status);
        setPriorityList(response.filters.priority);
        setCategoryList([
          ...response.filters.category,
          { id: 0, name: "Adicionar nova categoria" },
        ]);
        setTeamList([
          ...response.filters.team,
          { id: 0, name: "Adicionar nova equipe responsável" },
        ]);

        //setando os valores padrão
        setPriority(
          props.priority == null
            ? ""
            : props.priority == "Urgent"
            ? "Urgente"
            : props.priority == "Medium"
            ? "Pouco urgente"
            : "Não urgente"
        );
        const selectedStatus = response.filters.status.find(
          (item) => item.name === props.status
        );
        if (selectedStatus) {
          setStatus(selectedStatus);
        }
        const selectedCategory = response.filters.category.find(
          (item) => item.name === props.category
        );
        if (selectedCategory) {
          setCategory(selectedCategory);
        }
        const selectedTeam = response.filters.team.find(
          (item) => item.name === props.team
        );
        if (selectedTeam) {
          setTeam(selectedTeam);
        }
      } else {
        setAlertError(true);
        setAlertMessage("Erro ao capturar filtros");
      }
    });
  }, [props.priority, props.status, props.category, props.team]);

  const onEdit = () => {
    setIsModalOpenEditClassification(true);
  };

  const saveEditClassification = () => {
    if (priority == "") {
      setIsValidPriority(false);
    }
    if (status == undefined) {
      setIsValidStatus(false);
    }
    if (category == undefined) {
      setIsValidCategory(false);
    }
    if (
      category != undefined &&
      category.name.toLowerCase().includes("adicionar nov") &&
      newCategory == ""
    ) {
      setIsValidNewCategory(false);
    }
    if (team == undefined) {
      setIsValidTeam(false);
    }
    if (
      team != undefined &&
      team.name.toLowerCase().includes("adicionar nov") &&
      newTeam == ""
    ) {
      setIsValidNewTeam(false);
    }

    if (
      priority != "" &&
      status != undefined &&
      ((category != undefined &&
        !category.name.toLowerCase().includes("adicionar nov")) ||
        (category != undefined &&
          category.name.toLowerCase().includes("adicionar nov") &&
          newCategory != "")) &&
      ((team != undefined &&
        !team.name.toLowerCase().includes("adicionar nov")) ||
        (newTeam != "" &&
          team != undefined &&
          team.name.toLowerCase().includes("adicionar nov")))
    ) {
      confirmEditClassifications();
    }
  };

  const confirmEditClassifications = async () => {
    let categoryCreated = null;
    let teamCreated = null;

    //cadastrar categoria
    if (newCategory != "") {
      categoryCreated = await addCategory(newCategory);
    }

    //cadastrar equipe
    if (newTeam != "") {
      teamCreated = await addTeam(newTeam);
    }

    if (newCategory != "" && categoryCreated.id == undefined) {
      setAlertError(true);
      setAlertMessage("Erro ao criar categoria");
    } else if (newTeam != "" && teamCreated.id == undefined) {
      setAlertError(true);
      setAlertMessage("Erro ao criar equipe responsável");
    } else {
      addClassification(
        props.id,
        priority,
        status!.id,
        newCategory != "" ? categoryCreated.id : category!.id,
        newTeam != "" ? teamCreated.id : team!.id
      ).then((response) => {
        if (response.success) {
          setIsModalOpenEditClassification(false);
          setAlertSuccess(true);
          setAlertMessage(response.message);
          setTimeout(() => {
            props.onUpdate();
          }, 1500);
        } else {
          setAlertError(true);
          setAlertMessage("Erro ao editar classificação");
        }
      });
    }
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
      <ConfirmModal
        isModalOpen={isReopenModel}
        icon={faBoxOpen}
        title="Tem certeza que deseja reabrir a chamada?"
        colorTheme="green"
        titleButton="Reabrir"
        onClick={confirmReopen}
        onCancel={() => {
          setIsReopenModel(false);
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
      <Modal
        isShow={isModalAddJustifyOpen}
        closeFilter={deleteCall}
        title="Adicionar justificativa"
        body={[
          <TextArea
            key={0}
            placeholder="Justifique a exclusão da chamada"
            isValid={true}
            value={justifyValue}
            onChange={(value) => {
              setJustifyValue(value);
            }}
          />,
        ]}
        buttonText1="Salvar"
        buttonAction1={deleteCall}
      />
      <Modal
        isShow={isModalOpenEditClassification}
        closeFilter={() => {
          setIsModalOpenEditClassification(false);
        }}
        title="Editar classificação"
        body={[
          <Select
            key={0}
            defaltText="Ordem de prioridade"
            isValid={isValidPriority}
            values={priorityList}
            selectedValue={priority}
            onChange={(value) => {
              setIsValidPriority(true);
              setPriority(value);
            }}
          />,
          <Select
            key={1}
            defaltText="Status"
            isValid={isValidStatus}
            values={statusList.map((item) => item.name)}
            selectedValue={status != undefined ? status.name : ""}
            onChange={(value) => {
              setIsValidStatus(true);

              const selectedStatus = statusList.find(
                (item) => item.name === value
              );

              if (selectedStatus) {
                setStatus(selectedStatus);
              }
            }}
          />,
          <SelectInput
            key={2}
            defaltText="Categoria de serviço"
            isValid={isValidCategory}
            values={categoryList.map((item) => item.name)}
            selectedValue={category != undefined ? category.name : ""}
            onChange={(value) => {
              setIsValidCategory(true);
              const selectedCategory = categoryList.find(
                (item) => item.name === value
              );

              if (selectedCategory) {
                setCategory(selectedCategory);
              }
            }}
            inputDefaltText="Adicionar categoria"
            inputValue={newCategory}
            inputOnChange={(value) => {
              if (value != "") {
                setIsValidNewCategory(true);
              } else {
                setIsValidNewCategory(false);
              }
              setNewCategory(value);
            }}
            isValidInput={isValidNewCategory}
          />,
          <SelectInput
            key={3}
            defaltText="Equipe responsável"
            isValid={isValidTeam}
            values={teamList.map((item) => item.name)}
            selectedValue={team != undefined ? team.name : ""}
            onChange={(value) => {
              setIsValidTeam(true);
              const selectedTeam = teamList.find((item) => item.name === value);

              if (selectedTeam) {
                setTeam(selectedTeam);
              }
            }}
            inputDefaltText="Adicionar equipe responsável"
            inputValue={newTeam}
            inputOnChange={(value) => {
              if (value != "") {
                setIsValidNewTeam(true);
              } else {
                setIsValidNewTeam(false);
              }
              setNewTeam(value);
            }}
            isValidInput={isValidNewTeam}
          />,
        ]}
        buttonText1="Atualizar"
        buttonAction1={saveEditClassification}
      />
      <div ref={dropdownRef} className={styles.container}>
        <div onClick={props.onClick} className={styles.callContainer}>
          <div className={styles.callImage}>
            {props.images != null && props.images.fileName && (
              <div className={loading ? `${styles.loader}` : ""}>
                <div className={loading ? `${styles.loaderReload}` : ""}></div>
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
            <div className={styles.callUser}>
              <div className={styles.userNotHasImage}>
                {normalize(props.userName.split(" ")[0][0]) +
                  normalize(props.userName.split(" ")[1][0])}
              </div>
              <p>{props.userName}</p>
            </div>
            <h6 className={styles.title}>{props.title}</h6>
            <p className={styles.description}>{props.description}</p>
            <p className={styles.date}>Postado em {formatDate(props.date)}</p>
          </div>
          {props.category && props.priority && props.team && (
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
                {props.status}
              </div>
              <div
                className={`${styles.buttonPriority} ${
                  props.priority == "Urgent"
                    ? styles.p1
                    : props.priority == "Medium"
                    ? styles.p2
                    : props.priority == "No"
                    ? styles.p3
                    : styles.p4
                }`}
              >
                {props.priority == "Urgent"
                  ? "Urgente"
                  : props.priority == "Medium"
                  ? "Pouco urgente"
                  : "Não urgente"}
              </div>
            </div>
          )}
        </div>
        <div className={styles.callMore}>
          <div
            className={styles.iconCallMore}
            onClick={() => {
              setIsDropdownOpen(!isDropdownOpen);
            }}
          >
            <FontAwesomeIcon icon={faEllipsisVertical} />
          </div>
          <Dropdown
            isOpen={isDropdownOpen}
            values={
              props.category != null &&
              props.priority != null &&
              props.team != null && !props.active
                ? [
                    {
                      text: "Editar",
                      onClick: onEdit,
                    },
                    {
                      isRed: true,
                      text: "Excluir",
                      onClick: onDelete,
                    },
                  ]
                : !props.active ? [
                    {
                      isRed: true,
                      text: "Excluir",
                      onClick: onDelete,
                    }
                  ] : [{
                      isRed: false,
                      text: "Reabrir",
                      onClick: onReopen,
                    }]
            }
          />
        </div>
      </div>
    </>
  );
}
import React, { useEffect, useState } from "react";
import styles from "./styles.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleLeft, faAngleRight } from "@fortawesome/free-solid-svg-icons";

interface Ipagination {
  quantity: number;
  page: number;
  onChange: (value: number) => void;
  isFloatButton?: boolean;
}

export default function Pagination(props: Ipagination) {
  const { quantity, page, onChange } = props;
  const [maxPagesToShow, setMaxPagesToShow] = useState(5);

  useEffect(() => {
    const handleResize = () => {
      setMaxPagesToShow(window.innerWidth < 800 ? 3 : 5);
    };

    handleResize(); // Set the initial value
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const renderPageNumbers = () => {
    const pageNumbers = [];
    const halfPagesToShow = Math.floor(maxPagesToShow / 2);

    if (quantity <= maxPagesToShow) {
      for (let i = 1; i <= quantity; i++) {
        pageNumbers.push(i);
      }
    } else {
      let startPage = Math.max(page - halfPagesToShow, 1);
      let endPage = Math.min(page + halfPagesToShow, quantity);

      if (startPage === 1) {
        endPage = maxPagesToShow;
      } else if (endPage === quantity) {
        startPage = quantity - maxPagesToShow + 1;
      }

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      if (startPage > 1) {
        pageNumbers.unshift("...");
        pageNumbers.unshift(1);
      }

      if (endPage < quantity) {
        pageNumbers.push("...");
        pageNumbers.push(quantity);
      }
    }

    return pageNumbers;
  };

  return (
    <div className={`${styles.container} ${props.isFloatButton == true && styles.floatButton} ${props.quantity < 2 && styles.invisible}`}>
      {page > 1 && (
        <button
          className={styles.navigationButton}
          onClick={() => onChange(page - 1)}
        >
          <FontAwesomeIcon icon={faAngleLeft} /> Anterior
        </button>
      )}
      {renderPageNumbers().map((pageNumber, index) => (
        <div key={index}>
          {pageNumber == "..." ? (
            <p>{pageNumber}</p>
          ) : (
            <button
              className={
                page === pageNumber ? styles.activePage : styles.pageButton
              }
              onClick={() =>
                typeof pageNumber === "number" && onChange(pageNumber)
              }
              disabled={typeof pageNumber !== "number"}
            >
              {pageNumber}
            </button>
          )}
        </div>
      ))}
      {page < quantity && (
        <button
          className={styles.navigationButton}
          onClick={() => onChange(page + 1)}
        >
          Próximo <FontAwesomeIcon icon={faAngleRight} />
        </button>
      )}
    </div>
  );
}

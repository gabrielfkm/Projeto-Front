import React, { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./datePicker.module.scss";
import { faCalendarDays } from "@fortawesome/free-solid-svg-icons";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { dateMask } from "@/utils/functions";

interface IdatePicker {
  selectedDate: string;
  placeholder: string;
  disble?: boolean;
  maxDate?: Date;
  minDate?: Date;
  onchange: (value: string) => void;
}

export default function CustomDatePicker(props: IdatePicker) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleDateChange = (date: Date | null) => {
    if (date) {
      const formattedDate = dateMask(
        date.toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      );
      props.onchange(formattedDate);
    }
    setIsCalendarOpen(false);
  };

  const toggleCalendar = () => {
    setIsCalendarOpen(!isCalendarOpen);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      containerRef.current &&
      !containerRef.current.contains(event.target as Node)
    ) {
      setIsCalendarOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`${styles.container} ${props.disble && styles.disable}`}
      onClick={() => {
        if (props.disble !== true) {
          toggleCalendar();
        }
      }}
    >
      <input
        type="text"
        placeholder={props.placeholder}
        readOnly
        maxLength={10}
        value={props.selectedDate}
      />
      <FontAwesomeIcon icon={faCalendarDays} />
      {isCalendarOpen && (
        <div
          onClick={(e) => {
            e.stopPropagation();
          }}
          className={styles.datePicker}
        >
          <DatePicker
            selected={
              props.selectedDate
                ? new Date(
                    props.selectedDate.split("/").reverse().join("-") +
                      "T12:00:00"
                  )
                : null
            }
            onChange={handleDateChange}
            inline
            maxDate={props.maxDate}
            minDate={props.minDate}
            dateFormat="dd/MM/yyyy"
          />
        </div>
      )}
    </div>
  );
}

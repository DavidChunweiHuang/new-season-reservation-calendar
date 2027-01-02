import React, { useState, useEffect } from "react";
import './App.css';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import dayjs from 'dayjs';

function App() {

  // let remainedTime
  const options = ["11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"]
  const [value, setValue] = useState(dayjs())
  const [availableTime, setAvailableTime] = useState([]);
  const [restockTime, setRestockTime] = useState([]);

  const fetchData = async (queryDate) => {
    try {
      // 金鑰只在伺服器端（api/taken.js），這裡只拿到已被預約的時段
      const response = await fetch(`/api/taken?date=${encodeURIComponent(queryDate)}`)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const { taken: restockTimeElement } = await response.json();

      setRestockTime(restockTimeElement)

      console.log(`目前被選擇的時段：${restockTimeElement}`)

      const remained = options.filter(time => !restockTimeElement.includes(time))
      setAvailableTime(remained)
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const currentDate = value.format("YYYY/MM/DD")
    fetchData(currentDate)

  }, [value]); // 每次 value 被重新選擇時

  // 指定可選日期（格式：YYYY-MM-DD）
  const allowedDates = [
    "2026-12-29",
    "2026-12-30",
    "2026-12-31",
    "2027-01-01"
  ];

  // 🔹 合併兩個陣列，並加上 type 標記
  const combinedTimes = [
    ...restockTime.map((time) => ({ time, type: "restock" })),
    ...availableTime.map((time) => ({ time, type: "available" }))
  ];

  // 🔹 依照時間排序
  const sortedTimes = combinedTimes.sort((a, b) =>
    a.time.localeCompare(b.time)
  );

  const disabledDays = (date) => {
    // const dayOfWeek = date.day(); // day() 返回 0 (週日) 到 6 (週六)
    // return (dayOfWeek === 1 || dayOfWeek === 2);
    return !allowedDates.includes(date.format("YYYY-MM-DD"));
  }
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      {/* <div className="parent-container"> */}
      <div className="container">
        <DateCalendar
          value={value}
          onChange={(newValue) => {
            setValue(newValue)
          }}
          shouldDisableDate={disabledDays}
        />
        {/* 動態顯示可選時段 */}
        <div className="time-container">
          <div id="time-title">當日可預約時段</div>
          {/* <div className="subTime-container">
            {restockTime.length > 0 ? (
              restockTime.map((time, index) => (
                <div key={index} className="time-box-chosen">
                  {time}
                </div>
              ))
            ) : (
              <p className="no-time"></p>
            )}
          </div> */}
          {/* <div className="subTime-container">
            {availableTime.length > 0 ? (
              availableTime.map((time, index) => (
                <div key={index} className="time-box">
                  {time}
                </div>
              ))
            ) : (
              <p className="no-time">該日時段已額滿</p>
            )}
          </div> */}
          <div className="subTime-container">
            {sortedTimes.length > 0 ? (
              sortedTimes.map((item, index) => (
                <div
                  key={index}
                  className={item.type === "restock" ? "time-box-chosen" : "time-box"}
                >
                  {item.time}
                </div>
              ))
            ) : (
              <p className="no-time">該日時段已額滿</p>
            )}
          </div>
        </div>
      </div>


    </LocalizationProvider>
  );
}

export default App;


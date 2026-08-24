import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import styles from '.';

const DateRange = ({ dateFilterRange, setDateFilterRange }: any) => {
  const [selectedRange, setSelectedRange] = useState({ startDate: '', endDate: '' });

  useEffect(() => {
    if (dateFilterRange) {
      setSelectedRange({
        startDate: dateFilterRange[0]?.startDate || '',
        endDate: dateFilterRange[0]?.endDate || ''
      });
    }
  }, [dateFilterRange]);

  const onDayPress = (day: any) => {
    const { startDate, endDate } = selectedRange;

    if (!startDate || (startDate && endDate)) {
      setSelectedRange({ startDate: day.dateString, endDate: '' });
      setDateFilterRange([{ startDate: day.dateString, endDate: '' }]);
    } else if (!endDate && day.dateString > startDate) {
      setSelectedRange({ ...selectedRange, endDate: day.dateString });
      setDateFilterRange([{ ...selectedRange, endDate: day.dateString }]);
    } else {
      setSelectedRange({ startDate: day.dateString, endDate: '' });
      setDateFilterRange([{ startDate: day.dateString, endDate: '' }]);
    }
  };

  const markedDates = {};
  if (selectedRange.startDate) {
    //@ts-ignore
    markedDates[selectedRange.startDate] = { startingDay: true, color: '#50C878', textColor: 'white' };
  }
  if (selectedRange.endDate) {
    //@ts-ignore
    markedDates[selectedRange.endDate] = { endingDay: true, color: '#50C878', textColor: 'white' };
  }
  if (selectedRange.startDate && selectedRange.endDate) {
    let start = new Date(selectedRange.startDate);
    let end = new Date(selectedRange.endDate);
    let current = new Date(start);
    while (current < end) {
      const dateString = current.toISOString().split('T')[0];
      if (dateString !== selectedRange.startDate && dateString !== selectedRange.endDate) {
        //@ts-ignore
        markedDates[dateString] = { color: '#70d7c7', textColor: 'white' };
      }
      current.setDate(current.getDate() + 1);
    }
  }

  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={onDayPress}
        markedDates={markedDates}
        markingType="period"
        style={styles.calendar}
        theme={{
          textDayFontSize: 14,
          textMonthFontSize: 16,
          textDayHeaderFontSize: 14,
          //@ts-ignore
          arrowSize: 18,
        }}
      />
    </View>
  );
};

export default DateRange;

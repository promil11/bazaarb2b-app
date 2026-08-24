import React from 'react';
import { View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { mapValuesToDays } from '../../Util/Utilities';
import { windowWidth } from '../../constants/common.constants';

const DashboardChart = ({ labels, salesPerDay }:any) => {
  const skipInterval = labels.length > 15 ? 3 : 1;
  const filteredLabels = labels.filter((_:any, index:any) => index % skipInterval === 0);
  const mappedData = labels.length > 0 ? mapValuesToDays(salesPerDay, labels) : [];
  const data = {
    datasets: [
      {
        data: mappedData.length > 0 ? mappedData : [0], 
      },
    ],
    labels: filteredLabels.length > 0 ? filteredLabels : ['0'], 
  };
 

  return (
    <View>
      <LineChart
        data={data}
        width={windowWidth-90}
        height={220}
        chartConfig={{
          backgroundColor: '#ffffff',
          backgroundGradientFrom: '#ffffff',
          backgroundGradientTo: '#ffffff',
          decimalPlaces: 2,
          color: (opacity = 1) => `rgba(53, 162, 235, ${opacity})`,
          style: {
            borderRadius: 16,
          },
        }}
        bezier
        style={{
          marginVertical: 8,
          borderRadius: 16,
        }}
      />
    </View>
  );
};

export default DashboardChart;

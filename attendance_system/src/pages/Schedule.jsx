import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Schedule = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Schedule</Text>
      <Text style={styles.subtitle}>This screen will show scheduled classes and upcoming sessions.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#444', textAlign: 'center' },
});

export default Schedule;

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ImageBackground,
  Alert,
  Modal,
  ScrollView,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";

const images = [
  require("../styles/images/biblio_pic7.jpg"),
  require("../styles/images/biblio_pic11.jpg"),
  require("../styles/images/img.jpg"),
];

const Masterlist = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { classData } = route.params || {};
  const currentImage = images[0];

  // Example masterlist students (hardcoded)
  const sampleStudents = [
    { id: "1", name: "Juan Dela Cruz", status: "Present" },
    { id: "2", name: "Maria Santos", status: "Present" },
    { id: "3", name: "Pedro Reyes", status: "Absent" },
    { id: "4", name: "Ana Garcia", status: "Present" },
    { id: "5", name: "Jose Ramos", status: "Late" },
    { id: "6", name: "Isabella Lopez", status: "Present" },
    { id: "7", name: "Carlos Mendoza", status: "Absent" },
    { id: "8", name: "Rosa Fernandez", status: "Present" },
  ];

  const [students, setStudents] = useState(sampleStudents);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  // records: { [studentId]: [{date: 'YYYY-MM-DD', status: 'Present'|'Absent'|'Late'}] }
  const [recordsMap, setRecordsMap] = useState(() => {
    const map = {};
    const today = new Date();
    sampleStudents.forEach((s) => {
      const recs = [];
      for (let i = 0; i < 30; i++) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const iso = d.toISOString().slice(0, 10);
        const status = i % 7 === 0 ? "Absent" : i % 5 === 0 ? "Late" : "Present";
        recs.push({ date: iso, status });
      }
      map[s.id] = recs;
    });
    return map;
  });
  // violations: { [studentId]: [{date: 'YYYY-MM-DD', note: '...'}] }
  const [violationsMap, setViolationsMap] = useState(() => {
    const map = {};
    sampleStudents.forEach((s) => { map[s.id] = []; });
    return map;
  });
  const [daysRange, setDaysRange] = useState(7);
  const [selectedTab, setSelectedTab] = useState("students");

  const totalViolations = Object.values(violationsMap).reduce((acc, arr) => acc + (arr ? arr.length : 0), 0);
  const violationsArray = Object.keys(violationsMap).flatMap((sid) => {
    const student = students.find((s) => s.id === sid) || { id: sid, name: sid };
    return (violationsMap[sid] || []).map((v) => ({ studentId: sid, studentName: student.name, date: v.date, note: v.note }));
  });

  const handleUploadExcel = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.ms-excel"],
      });

        if (result.type === "success") {
        const file = result;
        const response = await fetch(file.uri);
        const buffer = await response.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet);

        if (data.length === 0) {
          Alert.alert("Error", "The Excel file is empty");
          return;
        }

        // Map Excel data to student format
        // Expects columns: ID, Name (or Student_Name, Name)
        const importedStudents = data.map((row, index) => ({
          id: row.ID || row.id || (index + 1).toString(),
          name: row.Name || row.name || row.Student_Name || row.student_name || "Unknown",
          status: "Present", // Default status
        }));

        setStudents(importedStudents);

        // Generate sample attendance records for past 30 days and empty violations
        const newRecords = {};
        const newViolations = {};
        const today = new Date();
        importedStudents.forEach((s) => {
          const recs = [];
          for (let i = 0; i < 30; i++) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            const iso = d.toISOString().slice(0, 10);
            // Simple deterministic status: alternate Present/Absent/Late
            const status = i % 7 === 0 ? "Absent" : i % 5 === 0 ? "Late" : "Present";
            recs.push({ date: iso, status });
          }
          newRecords[s.id] = recs;
          newViolations[s.id] = []; // start empty
        });
        setRecordsMap(newRecords);
        setViolationsMap(newViolations);

        Alert.alert("Success", `Imported ${importedStudents.length} students successfully!`);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to import Excel file: " + error.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Present":
        return "#28a745";
      case "Absent":
        return "#dc3545";
      case "Late":
        return "#ffc107";
      default:
        return "#6c757d";
    }
  };

  const openStudentRecord = (student) => {
    setSelectedStudent(student);
    setDaysRange(7);
    setRecordModalVisible(true);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.studentCard} activeOpacity={0.8} onPress={() => openStudentRecord(item)}>
      <View style={styles.studentInfo}>
        <Text style={styles.studentName}>{item.name}</Text>
        <Text style={styles.studentId}>ID: {item.id}</Text>
      </View>
      <View
        style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(item.status) },
        ]}
      >
        <Text style={styles.statusText}>{item.status}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ImageBackground
      source={currentImage}
      style={styles.container}
      imageStyle={{ opacity: 0.5 }}
    >
      <View style={styles.overlay}>
        {!classData ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Loading...</Text>
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <View style={styles.headerTop}> 
                <TouchableOpacity onPress={() => navigation.goBack()}>
                  <Text style={styles.backButton}>← Back</Text>
                </TouchableOpacity>
              </View>
              <View>
                <Text style={styles.headerTitle}>Class {classData.id}</Text>
                <Text style={styles.headerSubtitle}>
                  {classData.subject} • {classData.schedule}
                </Text>
              </View>
            </View>

            {/* Top menu tabs */}
            <View style={styles.topMenu}>
              <TouchableOpacity
                style={[styles.tab, selectedTab === 'students' && styles.tabActive]}
                onPress={() => setSelectedTab('students')}
              >
                <Text style={[styles.tabText, selectedTab === 'students' && styles.tabTextActive]}>Students</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tab, selectedTab === 'violations' && styles.tabActive]}
                onPress={() => setSelectedTab('violations')}
              >
                <Text style={[styles.tabText, selectedTab === 'violations' && styles.tabTextActive]}>Violations ({totalViolations})</Text>
              </TouchableOpacity>
            </View>

            {selectedTab === "students" ? (
              <View style={styles.listContainer}>
                <Text style={styles.listTitle}>Student Attendance ({students.length})</Text>
                {students.length === 0 ? (
                  <View style={styles.noStudentsContainer}>
                    <Text style={styles.noStudentsText}>No students available.</Text>
                  </View>
                ) : (
                  <FlatList
                    data={students}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                  />
                )}
              </View>
            ) : (
              <View style={styles.listContainer}>
                <Text style={styles.listTitle}>Violation Logs ({totalViolations})</Text>
                {violationsArray.length === 0 ? (
                  <View style={styles.noStudentsContainer}>
                    <Text style={styles.noStudentsText}>No violations recorded.</Text>
                  </View>
                ) : (
                  <FlatList
                    data={violationsArray.sort((a,b) => b.date.localeCompare(a.date))}
                    keyExtractor={(item, idx) => `${item.studentId}-${item.date}-${idx}`}
                    renderItem={({ item }) => (
                      <View style={styles.violationListRow}>
                        <View style={{flex:1}}>
                          <Text style={styles.violationStudent}>{item.studentName}</Text>
                          <Text style={styles.violationNote}>{item.note}</Text>
                        </View>
                        <Text style={styles.recordDate}>{item.date}</Text>
                      </View>
                    )}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                  />
                )}
              </View>
            )}
          </>
        )}
        {/* Student Record Modal */}
        <Modal visible={recordModalVisible} animationType="slide" transparent={true} onRequestClose={() => setRecordModalVisible(false)}>
          <View style={styles.recordModalOverlay}>
            <View style={styles.recordModal}>
              <View style={styles.recordHeader}>
                <TouchableOpacity onPress={() => setRecordModalVisible(false)}>
                  <Text style={styles.backButton}>← Close</Text>
                </TouchableOpacity>
                <Text style={styles.recordTitle}>{selectedStudent ? selectedStudent.name : ''}</Text>
              </View>

              <View style={styles.rangeButtons}>
                {[7,14,30,90].map((d) => (
                  <TouchableOpacity key={d} style={[styles.rangeBtn, daysRange===d && styles.rangeBtnActive]} onPress={() => setDaysRange(d)}>
                    <Text style={[styles.rangeBtnText, daysRange===d && styles.rangeBtnTextActive]}>{d===90? 'All': `${d}d`}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <ScrollView style={styles.recordBody}>
                <Text style={styles.sectionTitle}>Attendance (last {daysRange} days)</Text>
                {selectedStudent && recordsMap[selectedStudent.id] ? (
                  recordsMap[selectedStudent.id]
                    .filter(r => {
                      if (daysRange===90) return true;
                      const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - (daysRange-1));
                      return new Date(r.date) >= cutoff;
                    })
                    .map((r) => (
                      <View key={r.date} style={styles.recordRow}>
                        <Text style={styles.recordDate}>{r.date}</Text>
                        <Text style={[styles.recordStatus, {color: getStatusColor(r.status)}]}>{r.status}</Text>
                      </View>
                    ))
                ) : (
                  <Text style={styles.emptyText}>No attendance records available.</Text>
                )}

                <Text style={[styles.sectionTitle, {marginTop:16}]}>Violations</Text>
                {selectedStudent && violationsMap[selectedStudent.id] && violationsMap[selectedStudent.id].length>0 ? (
                  violationsMap[selectedStudent.id].map((v, idx) => (
                    <View key={idx} style={styles.violationRow}>
                      <Text style={styles.recordDate}>{v.date}</Text>
                      <Text style={styles.violationText}>{v.note}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyText}>No violations recorded.</Text>
                )}

                <TouchableOpacity style={styles.addViolationBtn} onPress={() => {
                  if (!selectedStudent) return;
                  const id = selectedStudent.id;
                  const note = `Violation at ${new Date().toISOString().slice(0,19).replace('T',' ')}`;
                  const v = { date: new Date().toISOString().slice(0,10), note };
                  setViolationsMap(prev => ({...prev, [id]: [...(prev[id]||[]), v]}));
                  Alert.alert('Violation added', 'A sample violation was added for demo purposes.');
                }}>
                  <Text style={styles.addViolationBtnText}>+ Add Sample Violation</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    flex: 1,
    width: "100%",
    backgroundColor: "rgba(12, 43, 128, 0.7)",
    padding: 20,
  },
  header: {
    marginTop: 20,
    marginBottom: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  backButton: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  uploadButton: {
    backgroundColor: "#28a745",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  uploadButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#ddd",
    marginTop: 4,
  },
  listContainer: {
    flex: 1,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 20,
  },
  noStudentsContainer: {
    marginTop: 24,
    backgroundColor: "rgba(255,255,255,0.06)",
    padding: 18,
    borderRadius: 10,
    alignItems: "center",
  },
  noStudentsText: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 12,
    textAlign: "center",
  },
  uploadButtonLarge: {
    backgroundColor: "#28a745",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  studentCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 4,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0c2b80",
    marginBottom: 4,
  },
  studentId: {
    fontSize: 12,
    color: "#666",
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginLeft: 10,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  recordModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  recordModal: {
    width: "100%",
    maxHeight: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
  },
  recordHeader: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
    flexDirection: "row",
    alignItems: "center",
  },
  recordTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 12,
  },
  rangeButtons: {
    flexDirection: "row",
    padding: 10,
    justifyContent: "flex-start",
    gap: 8,
  },
  rangeBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: "#f0f0f0",
  },
  rangeBtnActive: {
    backgroundColor: "#0c2b80",
  },
  rangeBtnText: {
    color: "#333",
    fontWeight: "600",
  },
  rangeBtnTextActive: {
    color: "#fff",
  },
  recordBody: {
    padding: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  recordRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#f2f2f2",
  },
  recordDate: {
    color: "#333",
  },
  recordStatus: {
    fontWeight: "700",
  },
  violationRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#f6f6f6",
  },
  violationText: {
    color: "#c0392b",
  },
  addViolationBtn: {
    marginTop: 16,
    backgroundColor: "#d9534f",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  addViolationBtnText: {
    color: "#fff",
    fontWeight: "700",
  },
  topMenu: {
    flexDirection: "row",
    marginTop: 12,
    marginBottom: 6,
    gap: 8,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  tabActive: {
    backgroundColor: "#0c2b80",
  },
  tabText: {
    color: "#fff",
    fontWeight: "700",
  },
  tabTextActive: {
    color: "#fff",
  },
  violationListRow: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  violationStudent: {
    fontWeight: "700",
    color: "#0c2b80",
  },
  violationNote: {
    color: "#333",
    marginTop: 4,
  },
});

export default Masterlist;

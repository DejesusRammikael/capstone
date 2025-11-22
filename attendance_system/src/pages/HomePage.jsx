import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import colors from "../styles/colors";

const images = [
  require("../styles/images/biblio_pic7.jpg"),
  require("../styles/images/biblio_pic11.jpg"),
  require("../styles/images/img.jpg"),
];

const HomePage = () => {
  const navigation = useNavigation();
  const currentImage = images[0];
  const [modalVisible, setModalVisible] = useState(false);
  const [section, setSection] = useState("");
  const [subject, setSubject] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [classes, setClasses] = useState([
    { id: "4A", subject: "FRE", schedule: "Tuesday 5:00pm - 7:00pm" },
    { id: "4B", subject: "QME", schedule: "Friday 10:00am - 1:00pm" },
    { id: "4C", subject: "FL", schedule: "Saturday 6:00am - 10:00am" },
  ]);

  const handleCardPress = (classData) => {
    navigation.navigate("Masterlist", { classData });
  };

  const handleCreateClass = () => {
    if (section && subject && day && time) {
      const newClass = {
        id: section,
        subject: subject,
        schedule: `${day} ${time}`,
      };
      setClasses([...classes, newClass]);
      setSection("");
      setSubject("");
      setDay("");
      setTime("");
      setModalVisible(false);
    } else {
      alert("Please fill in all fields");
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={() => handleCardPress(item)}>
      <View style={styles.cardLeftRow}>
        <Text style={styles.cardTitle}>{item.id}</Text>
        <View style={styles.subjectPill}>
          <Text style={styles.subjectText}>{item.subject}</Text>
        </View>
      </View>

      <View style={styles.cardRight}>
        <Text style={styles.scheduleText}>{item.schedule}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ImageBackground source={currentImage} style={styles.container} imageStyle={{ opacity: 0.5 }}>
      <View style={styles.overlay}>
        <View style={styles.headerContainer}>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.createButtonText}>+ Create Class</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={classes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          scrollEnabled={true}
        />

        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Create New Class</Text>

              <Text style={styles.label}>Section</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 4A"
                value={section}
                onChangeText={setSection}
              />

              <Text style={styles.label}>Subject</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., FRE"
                value={subject}
                onChangeText={setSubject}
              />

              <Text style={styles.label}>Day</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Tuesday"
                value={day}
                onChangeText={setDay}
              />

              <Text style={styles.label}>Time</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 5:00pm - 7:00pm"
                value={time}
                onChangeText={setTime}
              />

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.createButtonModal]}
                  onPress={handleCreateClass}
                >
                  <Text style={styles.buttonText}>Create</Text>
                </TouchableOpacity>
              </View>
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
    flexDirection: "column",
    backgroundColor: "rgba(12, 43, 128, 0.7)",
    padding: 20,
  },
  headerContainer: {
    paddingTop: 40,
    marginBottom: 15,
    zIndex: 10,
  },
  list: {
    width: "100%",
    alignItems: "stretch",
    paddingBottom: 40,
    flex: 1,
  },
  card: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 10,       // unchanged vertical padding
    paddingHorizontal: 18,     // reduced so content sits at card's left edge
    marginVertical: 11,
    height: 72,                // small vertical size
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 4,
  },
  cardLeftRow: {
    flexDirection: "row",
    alignItems: "center",
    // no left margin so ID is flush to the card's left padding
  },
  cardRight: {
    flex: 1,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0c2b80",
    marginRight: 10,
    textAlign: "left",
  },
  subjectPill: {
    backgroundColor: "rgba(12,43,128,0.08)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
  },
  subjectText: {
    color: "#0c2b80",
    fontWeight: "700",
    fontSize: 13,
  },
  scheduleText: {
    color: "#555",
    fontSize: 13,
    textAlign: "right",
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 20,
    color: "#ffffff",
  },
  createButton: {
    backgroundColor: "#0c2b80",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: -10,
    marginTop: 50,
    alignSelf: "flex-start",
  },
  createButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 25,
    width: "85%",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0c2b80",
    marginBottom: 20,
    textAlign: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginTop: 15,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#333",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#ccc",
  },
  createButtonModal: {
    backgroundColor: "#0c2b80",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});

export default HomePage;

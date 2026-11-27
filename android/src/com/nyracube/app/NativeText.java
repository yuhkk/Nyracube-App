package com.nyracube.app;
/** Localisation of host-level errors; technical engine details are preserved. */
public final class NativeText {
 private NativeText(){}
 public static String error(String message,String language){if(!"en".equals(language)||message==null)return message;String[][] pairs={
 {"Der Auftrag konnte nicht abgeschlossen werden: ","The request could not be completed: "},
 {"Ein Dateidialog ist bereits geöffnet.","A file dialog is already open."},
 {"Die Datei ist zu groß.","The file is too large."},
 {"Kein Dateiauswahldialog verfügbar.","No file picker is available."},
 {"Datei konnte nicht verarbeitet werden: ","The file could not be processed: "},
 {"Datei nicht erreichbar","File unavailable"},
 {"Die Datei ist größer als 25 MB","The file is larger than 25 MB"}
 };for(String[] pair:pairs)message=message.replace(pair[0],pair[1]);return message;}
}

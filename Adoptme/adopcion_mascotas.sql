-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: adopcion_mascotas
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `adopciones`
--

DROP TABLE IF EXISTS `adopciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `adopciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `publicacion_id` int NOT NULL,
  `adoptante_uid` int NOT NULL,
  `fecha_adopcion` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `adoptante_uid` (`adoptante_uid`),
  KEY `adopciones_ibfk_1` (`publicacion_id`),
  CONSTRAINT `adopciones_ibfk_1` FOREIGN KEY (`publicacion_id`) REFERENCES `publicaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `adopciones_ibfk_2` FOREIGN KEY (`adoptante_uid`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `adopciones`
--

LOCK TABLES `adopciones` WRITE;
/*!40000 ALTER TABLE `adopciones` DISABLE KEYS */;
INSERT INTO `adopciones` VALUES (5,5,2,'2025-11-08 23:14:53');
/*!40000 ALTER TABLE `adopciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `historial_adopciones`
--

DROP TABLE IF EXISTS `historial_adopciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `historial_adopciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `adopcion_id` int NOT NULL,
  `fecha_registro` datetime DEFAULT CURRENT_TIMESTAMP,
  `accion` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `adopcion_id` (`adopcion_id`),
  CONSTRAINT `historial_adopciones_ibfk_1` FOREIGN KEY (`adopcion_id`) REFERENCES `adopciones` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `historial_adopciones`
--

LOCK TABLES `historial_adopciones` WRITE;
/*!40000 ALTER TABLE `historial_adopciones` DISABLE KEYS */;
/*!40000 ALTER TABLE `historial_adopciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `logs_errores`
--

DROP TABLE IF EXISTS `logs_errores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `logs_errores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `mensaje_error` text,
  `fecha_error` datetime DEFAULT CURRENT_TIMESTAMP,
  `origen` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `logs_errores`
--

LOCK TABLES `logs_errores` WRITE;
/*!40000 ALTER TABLE `logs_errores` DISABLE KEYS */;
/*!40000 ALTER TABLE `logs_errores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notificaciones`
--

DROP TABLE IF EXISTS `notificaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notificaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `mensaje` text,
  `leido` bit(1) DEFAULT b'0',
  `fecha_creacion` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `notificaciones_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notificaciones`
--

LOCK TABLES `notificaciones` WRITE;
/*!40000 ALTER TABLE `notificaciones` DISABLE KEYS */;
/*!40000 ALTER TABLE `notificaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `publicaciones`
--

DROP TABLE IF EXISTS `publicaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `publicaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) NOT NULL,
  `edad` varchar(100) DEFAULT NULL,
  `raza` varchar(100) DEFAULT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `genero` varchar(50) DEFAULT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  `descripcion` text,
  `ubicacion_texto` varchar(255) DEFAULT NULL,
  `dueno_uid` int NOT NULL,
  `adoptado` bit(1) DEFAULT b'0',
  `fecha_creacion` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `dueno_uid` (`dueno_uid`),
  CONSTRAINT `publicaciones_ibfk_1` FOREIGN KEY (`dueno_uid`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `publicaciones`
--

LOCK TABLES `publicaciones` WRITE;
/*!40000 ALTER TABLE `publicaciones` DISABLE KEYS */;
INSERT INTO `publicaciones` VALUES (5,'nikol','12','12','perro','macho','file:///data/user/0/host.exp.exponent/cache/ExperienceData/%2540anonymous%252FMyApp-3fd5cd03-f505-4ecf-8042-0ac21eab3eb4/ImagePicker/70eeac36-6061-4361-958e-89b8d764e19b.png','12','12',4,_binary '','2025-11-08 21:17:07');
/*!40000 ALTER TABLE `publicaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL,
  `nombre` varchar(50) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Administrador'),(2,'Usuario');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ubicaciones`
--

DROP TABLE IF EXISTS `ubicaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ubicaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `departamento` varchar(100) DEFAULT NULL,
  `ciudad` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ubicaciones`
--

LOCK TABLES `ubicaciones` WRITE;
/*!40000 ALTER TABLE `ubicaciones` DISABLE KEYS */;
/*!40000 ALTER TABLE `ubicaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `display_name` varchar(255) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `departamento` varchar(100) DEFAULT NULL,
  `ciudad` varchar(100) DEFAULT NULL,
  `notificaciones` bit(1) DEFAULT b'1',
  `rol_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `rol_id` (`rol_id`),
  CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'usuario@dominio.com','$2a$10$pHQhI2L2s/XP.E6Q9Px5WuqT3z/TaRlS4DOBDn4mj6XwjjrGFqX2q','Nombre Usuario',NULL,NULL,NULL,_binary '',2,'2025-11-09 14:21:16'),(2,'andres@gmail.com','$2a$10$eCSqiWyU4UE031EfBg1fOek7VtuMBGY0.V/y7sB9HhCzdcuvnfe4y','andres','file:///data/user/0/host.exp.exponent/cache/ExperienceData/%2540anonymous%252FMyApp-3fd5cd03-f505-4ecf-8042-0ac21eab3eb4/ImagePicker/9ac94563-3890-4312-bed6-72698e69d233.png',NULL,NULL,_binary '',2,'2025-11-09 14:21:16'),(3,'dai123@gmail.com','$2a$10$kuhjJUfzx5a76JkT4sfLYurK/jTOOeRZv3NdJaMfUFA0vo5YF4bC6','dainer','file:///data/user/0/host.exp.exponent/cache/ExperienceData/%2540anonymous%252FMyApp-3fd5cd03-f505-4ecf-8042-0ac21eab3eb4/ImagePicker/d712eb1d-6fb9-4a01-8aab-058ae53d9afe.png','CHOCO','QUIBDO',_binary '',2,'2025-11-09 14:21:16'),(4,'nikol@gmail.com','$2a$10$y0Vwde8G64iQJ.YYW1f/oudLYIUW/Np6wftEhHW6zJUPq6MeS5Htu','nikol',NULL,NULL,NULL,_binary '',2,'2025-11-09 14:21:16'),(5,'jhosser@gmail.com','$2a$10$ONyyLHsg7TPXSJo266zBKezeI7gdxlBD0UkskhSrWvBXIpjOag05.','jhosser',NULL,NULL,NULL,_binary '',2,'2025-11-09 14:21:16'),(6,'kenia@gmail.com','$2a$10$q0YM7vjyIUBZGdYoBmM3UOA39S2wACN05gIEQ4oLZQdK0bqJ2TzOK','kenia',NULL,NULL,NULL,_binary '',2,'2025-11-09 14:21:16'),(7,'imanol@gmail.com','$2a$10$u5DsOekSyvtbU/8nAGDRJ.Ckj2l08PynHpFFeE.WlvB8zgvnKbuNu','imanol','file:///data/user/0/host.exp.exponent/cache/ExperienceData/%2540anonymous%252FMyApp-3fd5cd03-f505-4ecf-8042-0ac21eab3eb4/ImagePicker/002e34db-2775-483b-960c-a6a0f527a4c6.png',NULL,NULL,_binary '',2,'2025-11-09 14:21:16'),(8,'admin@gmail.com','$2a$10$EF4Hf7wzCUfft1lL9874muKWJUXtcD/yWUbFVTdoDaGMDXamEjZiu','Admistrador',NULL,NULL,NULL,_binary '',1,'2025-11-09 14:21:16'),(9,'profe@gmail.com','$2a$10$hJ3UtN.LwJgktaWT74nHquZDV8ajLwDLpfXwcfByrkAqbmPGfq67W','profe',NULL,NULL,NULL,_binary '',1,'2025-11-09 14:37:11'),(10,'nikol1@gmail.com','$2a$10$Dras2G2Aro..iE/NMV3KGu/kCxvum5.IrCtb97dfDrQrUMmQS/h6e','nikol',NULL,NULL,NULL,_binary '',2,'2025-11-12 06:04:24');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-12 23:13:13

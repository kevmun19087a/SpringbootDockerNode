# =========================================================
# Etapa 1: Construccion (build) con Maven
# =========================================================
FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /app

# Copiamos primero el pom.xml para aprovechar la cache de capas de Docker
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copiamos el codigo fuente y compilamos
COPY src ./src
RUN mvn clean package -DskipTests -B

# =========================================================
# Etapa 2: Imagen final de ejecucion (liviana)
# =========================================================
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Usuario no root por buenas practicas de seguridad
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

COPY --from=build /app/target/biblioteca-api.jar app.jar

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
    CMD wget -q --spider http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]

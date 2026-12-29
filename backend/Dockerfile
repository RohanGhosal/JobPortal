FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN groupadd -g 10001 jobportal && useradd -u 10001 -g 10001 -M -s /usr/sbin/nologin jobportal
COPY --from=build --chown=10001:10001 /app/target/JobPortal-0.0.1-SNAPSHOT.jar /app/app.jar
USER 10001:10001
ENV PORT=8080 SERVER_ADDRESS=0.0.0.0 APP_SEED_ENABLED=false APP_WRITES_ENABLED=false JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60.0"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
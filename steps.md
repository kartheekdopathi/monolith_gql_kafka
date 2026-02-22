steps
---------
1. i created docker compose file then pull images after that up containers
2. created .env file in backend for mysql config details
3. using below command i connected docker mysql
    docker exec -it mysql mysql -u appuser -p monolith_app
    show databases: docker exec -it mysql mysql -u appuser -p -e "SHOW DATABASES;"

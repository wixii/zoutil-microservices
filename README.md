# Zoutil — Architecture Microservices sur Kubernetes

## Description

Zoutil est une application web C2C permettant à des utilisateurs de mettre à disposition leurs outils personnels et d’emprunter ceux d’autres membres de la communauté.

Ce projet illustre la mise en œuvre d’une architecture cloud moderne basée sur des microservices, conteneurisés avec Docker et orchestrés avec Kubernetes, tout en intégrant des mécanismes de routage et de sécurité.

---

## Quick Start

### 1. Démarrer Minikube et activer l’Ingress

```bash
minikube start
minikube addons enable ingress
```

### 2. Récupérer l’IP de Minikube

```bash
minikube ip
```

Ajouter cette IP dans le fichier `hosts` :

```text
<MINIKUBE_IP> zoutil.local
```

Exemple :

```text
192.168.49.2 zoutil.local
```

### 3. Générer le certificat TLS local

```bash
mkcert -install
mkcert zoutil.local
```

### 4. Créer le namespace et le secret TLS

```bash
kubectl create namespace zoutil
kubectl create secret tls zoutil-tls \
  --cert=zoutil.local.pem \
  --key=zoutil.local-key.pem \
  -n zoutil
```

### 5. Déployer l’application

```bash
kubectl apply -f infra/k8s/
```

### 6. Vérifier le déploiement

```bash
kubectl get all -n zoutil
```

Tous les pods doivent être en état `Running`.

### 7. Accéder à l’application

```text
https://zoutil.local
```

Remarque : selon l’environnement, il peut être nécessaire d’exécuter :

```bash
minikube tunnel
```

---

## Architecture

L’application repose sur les composants suivants :

- **Frontend** : React TypeScript
- **API Gateway** : Spring Cloud Gateway

### Microservices

- `user-service` : gestion des utilisateurs
- `tool-service` : gestion des outils
- `borrow-service` : gestion des emprunts

### Infrastructure

- **Base de données** : MySQL (persistée via PVC)
- **Ingress** : NGINX avec TLS

### Sécurité

- HTTPS via `mkcert`
- RBAC Kubernetes
- ServiceAccounts dédiés

---

## Prérequis

- Docker
- Kubernetes (Minikube recommandé)
- `kubectl`
- `mkcert`


---

## Accès à l’application

Application disponible à l’adresse :

```text
https://zoutil.local
```

### Remarques HTTPS

- Chrome et Edge reconnaissent automatiquement le certificat `mkcert`
- Firefox peut nécessiter une configuration supplémentaire

---

## Données et utilisation

La base de données est initialisée au démarrage du cluster.

Les données :
- ne sont pas versionnées
- ne sont pas partagées entre environnements

### Pour tester :

- Créer un compte utilisateur
- Ajouter des outils
- Effectuer des emprunts

---

## Images Docker

Images disponibles sur Docker Hub :

- `wixiii/zoutil-api-gateway:1.0`
- `wixiii/zoutil-user-service:1.2`
- `wixiii/zoutil-tool-service:1.0`
- `wixiii/zoutil-borrow-service:1.0`
- `wixiii/zoutil-frontend:1.2`

---

## Sécurité

- HTTPS via Ingress TLS
- RBAC Kubernetes (principe du moindre privilège)
- ServiceAccounts dédiés
- Kubernetes Secrets pour les données sensibles
- Images Docker versionnées (pas de `latest`)

---

## Remarques

Ce projet est conçu pour un environnement de développement local basé sur Minikube.
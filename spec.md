# To-Do Application Specification

## Overview
A personal to-do management application that allows users to create, manage, and track their tasks with different status states.

## Authentication
- Users authenticate using Internet Identity
- Each user has access only to their own to-do items

## Core Features

### To-Do Item Management
- Users can create new to-do items with:
  - Title (required)
  - Description (optional)
  - Due date (optional)
- Each to-do item has one of three states: "to do", "in progress", or "done"
- Users can edit existing to-do items (title, description, due date, and state)
- Users can delete to-do items

### Display and Filtering
- Main view shows all items except those marked as "done"
- Items marked as "done" are hidden from the main view by default
- A "Show done items" toggle allows users to view completed items
- Items are displayed in a responsive layout

## Backend Data Storage
- User to-do items are persisted in the backend
- Each to-do item contains: title, description, due date, status, creation timestamp, and user association
- Backend provides operations to create, read, update, and delete to-do items for authenticated users

## User Interface
- Responsive design using React and Tailwind CSS
- Clean, intuitive interface for managing to-do items
- Toggle functionality to show/hide completed items
- Forms for creating and editing to-do items

import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Array "mo:core/Array";
import Time "mo:core/Time";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Initialize the access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type TodoStatus = { #todo; #inProgress; #done };

  public type TodoItem = {
    title : Text;
    description : Text;
    dueDate : ?Int;
    status : TodoStatus;
    createdAt : Int;
  };

  public type TodoItemWithId = {
    id : Nat;
    item : TodoItem;
  };

  public type UserProfile = {
    name : Text;
  };

  module TodoItem {
    public func compare(todo1 : TodoItem, todo2 : TodoItem) : Order.Order {
      switch (todo1.dueDate, todo2.dueDate) {
        case (null, ?_) { #less };
        case (?_, null) { #greater };
        case (?d1, ?d2) {
          if (d1 < d2) {
            #less;
          } else if (d1 > d2) {
            #greater;
          } else {
            if (todo1.createdAt < todo2.createdAt) {
              #less;
            } else if (todo1.createdAt > todo2.createdAt) {
              #greater;
            } else {
              #equal;
            };
          };
        };
      };
    };
  };

  module TodoItemWithId {
    public func compare(item1 : TodoItemWithId, item2 : TodoItemWithId) : Order.Order {
      TodoItem.compare(item1.item, item2.item);
    };
  };

  let todos = Map.empty<Principal, Map.Map<Nat, TodoItem>>();
  let todoCounters = Map.empty<Principal, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  func getUserTodos(caller : Principal) : Map.Map<Nat, TodoItem> {
    switch (todos.get(caller)) {
      case (null) { Map.empty<Nat, TodoItem>() };
      case (?userTodos) { userTodos };
    };
  };

  func getNextId(caller : Principal) : Nat {
    switch (todoCounters.get(caller)) {
      case (null) {
        todoCounters.add(caller, 1);
        0;
      };
      case (?id) {
        let nextId = id + 1;
        todoCounters.add(caller, nextId);
        id;
      };
    };
  };

  // User Profile Management Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // To-Do Management Functions
  public shared ({ caller }) func createTodo(title : Text, description : Text, dueDate : ?Int) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create to-do items");
    };

    if (title.size() == 0) { Runtime.trap("Title cannot be empty") };

    let todo : TodoItem = {
      title;
      description;
      dueDate;
      status = #todo;
      createdAt = Time.now();
    };

    let id = getNextId(caller);
    let userTodos = getUserTodos(caller);
    userTodos.add(id, todo);
    todos.add(caller, userTodos);
    id;
  };

  public shared ({ caller }) func updateTodo(id : Nat, title : Text, description : Text, dueDate : ?Int, status : TodoStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update to-do items");
    };

    let userTodos = getUserTodos(caller);
    switch (userTodos.get(id)) {
      case (null) { Runtime.trap("To-Do item not found") };
      case (?_) {
        let updatedTodo : TodoItem = {
          title;
          description;
          dueDate;
          status;
          createdAt = Time.now();
        };
        userTodos.add(id, updatedTodo);
        todos.add(caller, userTodos);
      };
    };
  };

  public shared ({ caller }) func deleteTodo(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete to-do items");
    };

    let userTodos = getUserTodos(caller);
    if (not userTodos.containsKey(id)) {
      Runtime.trap("To-Do item not found");
    };
    userTodos.remove(id);
    todos.add(caller, userTodos);
  };

  public query ({ caller }) func getTodos(showDone : Bool) : async [TodoItemWithId] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view to-do items");
    };

    let userTodos = getUserTodos(caller);
    let filteredTodos = userTodos.entries().filter(
      func((_, todo)) {
        if (showDone) { true } else {
          todo.status != #done;
        };
      }
    );
    let mapped = filteredTodos.map(
      func((id, todo)) {
        { id; item = todo };
      }
    );
    mapped.toArray().sort();
  };

  public query ({ caller }) func getTodoById(id : Nat) : async TodoItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view to-do items");
    };

    let userTodos = getUserTodos(caller);
    switch (userTodos.get(id)) {
      case (null) { Runtime.trap("To-Do item not found") };
      case (?todo) { todo };
    };
  };

  public shared ({ caller }) func updateStatus(id : Nat, status : TodoStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update to-do status");
    };

    let userTodos = getUserTodos(caller);
    switch (userTodos.get(id)) {
      case (null) { Runtime.trap("To-Do item not found") };
      case (?todo) {
        let updatedTodo : TodoItem = {
          title = todo.title;
          description = todo.description;
          dueDate = todo.dueDate;
          status;
          createdAt = todo.createdAt;
        };
        userTodos.add(id, updatedTodo);
        todos.add(caller, userTodos);
      };
    };
  };
};

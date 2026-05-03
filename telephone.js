class TelephoneObserver {
  constructor(handler) {
    if (typeof handler !== 'function') {
      throw new TypeError('Observer handler must be a function');
    }
    this.handler = handler;
  }

  notify(event) {
    this.handler(event);
  }
}

class Telephone {
  constructor() {
    this.phoneNumbers = new Set();
    this.observers = new Set();

    const printNumberObserver = new TelephoneObserver((event) => {
      if (event.type === 'dial') {
        console.log(event.number);
      }
    });

    const fixedDialObserver = new TelephoneObserver((event) => {
      if (event.type === 'dial') {
        console.log('Now Dialling 2347023232');
      }
    });

    this.observers.add(printNumberObserver);
    this.observers.add(fixedDialObserver);
  }

  AddPhoneNumber(number) {
    if (typeof number !== 'string' && typeof number !== 'number') {
      throw new TypeError('Phone number must be a string or number');
    }

    const normalized = String(number).trim();
    if (!normalized) {
      throw new Error('Phone number cannot be empty');
    }

    this.phoneNumbers.add(normalized);
    this.notifyObservers({ type: 'add', number: normalized });
    return normalized;
  }

  RemovePhoneNumber(number) {
    const normalized = String(number).trim();
    const removed = this.phoneNumbers.delete(normalized);
    if (removed) {
      this.notifyObservers({ type: 'remove', number: normalized });
    }
    return removed;
  }

  DialPhoneNumber(number) {
    const normalized = String(number).trim();
    const event = { type: 'dial', number: normalized, success: false };

    if (!this.phoneNumbers.has(normalized)) {
      this.notifyObservers({ ...event, error: `Phone number not found: ${normalized}` });
      throw new Error(`Phone number not found: ${normalized}`);
    }

    event.success = true;
    this.notifyObservers(event);
    return `Dialing ${normalized}...`;
  }

  addObserver(observer) {
    if (typeof observer === 'function') {
      observer = new TelephoneObserver(observer);
    }

    if (!observer || typeof observer.notify !== 'function') {
      throw new TypeError('Observer must be a function or an object with a notify method');
    }

    this.observers.add(observer);
  }

  removeObserver(observer) {
    this.observers.delete(observer);
  }

  notifyObservers(event) {
    for (const observer of this.observers) {
      try {
        observer.notify(event);
      } catch (error) {
        // Ignore observer errors to avoid stopping notification chain
      }
    }
  }
}

module.exports = {
  Telephone,
  TelephoneObserver,
};

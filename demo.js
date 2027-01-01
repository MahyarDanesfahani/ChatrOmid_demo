// Chatr Omid production API integration.
(function () {
  'use strict';

  var BASE_PATH = '/ChatrOmid_demo/';
  var API_BASE = 'https://chatr-omid-backend.onrender.com';
  var CAUSES = {
    any: 'هرجا نیاز بیشتر است',
    edu: 'آموزش',
    health: 'درمان',
    food: 'معیشت',
    clothes: 'پوشاک',
    skill: 'توانمندسازی'
  };
  var STATUS = {
    received: 'درخواست دریافت شد',
    reviewing: 'در حال بررسی',
    approved: 'تأیید شده',
    in_progress: 'در حال پیگیری و اقدام',
    completed: 'تکمیل شده',
    rejected: 'تأیید نشده'
  };

  function digits(value) {
    return String(value || '')
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }

  function number(value) {
    return parseInt(digits(value).replace(/\D/g, ''), 10) || 0;
  }

  function field(form, name) {
    var item = form.elements.namedItem(name);
    if (!item) return '';
    if (typeof item.length === 'number' && !item.tagName) {
      for (var i = 0; i < item.length; i++) {
        if (item[i].checked) return item[i].value;
      }
      return '';
    }
    if ((item.type === 'checkbox' || item.type === 'radio') && !item.checked) return '';
    return String(item.value || '').trim();
  }

  function checkedValues(form, name) {
    return Array.prototype.slice.call(form.querySelectorAll('[name="' + name + '"]:checked'))
      .map(function (item) { return item.value; });
  }

  function api(path, options) {
    options = options || {};
    var headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    return fetch(API_BASE + path, Object.assign({}, options, {
      headers: headers,
      credentials: 'omit'
    })).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (!response.ok) {
          var message = data.detail;
          if (Array.isArray(message)) {
            message = message.map(function (x) { return x.msg; }).join('، ');
          }
          throw new Error(message || data.message || 'ارتباط با سرور برقرار نشد. کمی بعد دوباره تلاش کنید.');
        }
        return data;
      });
    }).catch(function (error) {
      if (error instanceof TypeError) {
        throw new Error('ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.');
      }
      throw error;
    });
  }

  function clearErrors(form) {
    form.querySelectorAll('.co-err,.co-alert').forEach(function (node) { node.remove(); });
    form.querySelectorAll('[aria-invalid]').forEach(function (node) { node.removeAttribute('aria-invalid'); });
  }

  function showErrors(form, errors) {
    clearErrors(form);
    var alert = document.createElement('p');
    alert.className = 'co-alert';
    alert.setAttribute('role', 'alert');
    alert.textContent = 'لطفاً موارد مشخص‌شده را اصلاح کنید.';
    form.insertBefore(alert, form.firstChild);

    Object.keys(errors).forEach(function (name) {
      var item = form.elements.namedItem(name);
      if (!item) return;
      var target = item;
      if (typeof item.length === 'number' && !item.tagName) target = item[0];
      var container = target.closest('.co-field') || target.closest('fieldset') || target.parentElement;
      if (target.type !== 'radio' && target.type !== 'checkbox') target.setAttribute('aria-invalid', 'true');
      if (container) {
        var message = document.createElement('span');
        message.className = 'co-err';
        message.textContent = errors[name];
        container.appendChild(message);
      }
    });
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function showResult(form, title, message, code, extra) {
    var result = document.createElement('section');
    result.className = 'co-done';
    result.setAttribute('role', 'status');
    var heading = document.createElement('h2');
    heading.textContent = title;
    result.appendChild(heading);

    var paragraph = document.createElement('p');
    paragraph.textContent = message;
    result.appendChild(paragraph);

    if (code) {
      var codeNode = document.createElement('p');
      codeNode.className = 'co-code';
      codeNode.dir = 'ltr';
      codeNode.textContent = code;
      result.appendChild(codeNode);
    }
    if (extra) result.appendChild(extra);
    form.hidden = true;
    form.insertAdjacentElement('afterend', result);
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function setBusy(form, busy) {
    var button = form.querySelector('[type="submit"]');
    if (!button) return;
    if (busy) {
      button.dataset.originalText = button.textContent;
      button.disabled = true;
      button.textContent = 'در حال ارسال...';
    } else {
      button.disabled = false;
      if (button.dataset.originalText) button.textContent = button.dataset.originalText;
    }
  }

  function validMobile(value) {
    return /^(\+?98|0098|0)?9\d{9}$/.test(digits(value).replace(/[\s-]/g, ''));
  }

  function submitCase(form) {
    var errors = {};
    var mobile = field(form, 'co_mobile');
    if (!field(form, 'co_relation')) errors.co_relation = 'نسبت خود را مشخص کنید.';
    if (field(form, 'co_name').length < 2) errors.co_name = 'نام را کامل وارد کنید.';
    if (!validMobile(mobile)) errors.co_mobile = 'شماره موبایل معتبر وارد کنید.';
    if (!field(form, 'co_province')) errors.co_province = 'استان را انتخاب کنید.';
    if (field(form, 'co_city').length < 2) errors.co_city = 'شهر یا روستا را وارد کنید.';
    if (number(field(form, 'co_children')) < 1) errors.co_children = 'تعداد کودکان را انتخاب کنید.';
    if (!field(form, 'co_age')) errors.co_age = 'گروه سنی را انتخاب کنید.';
    if (!field(form, 'co_need')) errors.co_need = 'مهم‌ترین نیاز را انتخاب کنید.';
    if (!field(form, 'co_consent')) errors.co_consent = 'برای ثبت درخواست، تأیید رضایت لازم است.';
    if (Object.keys(errors).length) {
      showErrors(form, errors);
      return Promise.resolve();
    }

    var payload = {
      name: field(form, 'co_name'),
      mobile: digits(mobile).replace(/[\s-]/g, ''),
      relation: field(form, 'co_relation'),
      province: field(form, 'co_province'),
      city: field(form, 'co_city'),
      children_count: number(field(form, 'co_children')),
      age_group: field(form, 'co_age'),
      need: field(form, 'co_need'),
      note: field(form, 'co_note'),
      consent: true
    };

    return api('/api/cases', { method: 'POST', body: JSON.stringify(payload) }).then(function (data) {
      var link = document.createElement('a');
      link.className = 'btn';
      link.href = BASE_PATH + 'track/';
      link.textContent = 'پیگیری وضعیت پرونده';
      showResult(form, 'درخواست شما ثبت شد', 'کد رهگیری را نگه دارید. برای مشاهده وضعیت، کد و شماره موبایل ثبت‌شده را وارد کنید.', data.tracking_code, link);
    });
  }

  function submitSupporter(form) {
    var errors = {};
    if (field(form, 'co_name').length < 2) errors.co_name = 'نام را کامل وارد کنید.';
    if (!validMobile(field(form, 'co_mobile'))) errors.co_mobile = 'شماره موبایل معتبر وارد کنید.';
    if (!field(form, 'co_role')) errors.co_role = 'نوع همراهی را انتخاب کنید.';
    if (!field(form, 'co_province')) errors.co_province = 'استان را انتخاب کنید.';
    if (Object.keys(errors).length) {
      showErrors(form, errors);
      return Promise.resolve();
    }

    var payload = {
      name: field(form, 'co_name'),
      mobile: digits(field(form, 'co_mobile')).replace(/[\s-]/g, ''),
      role: field(form, 'co_role'),
      province: field(form, 'co_province'),
      note: field(form, 'co_note'),
      wants_news: !!field(form, 'co_news')
    };
    return api('/api/supporters', { method: 'POST', body: JSON.stringify(payload) }).then(function (data) {
      showResult(form, 'به خانواده همراهان چتر امید خوش آمدید', 'درخواست عضویت شما ثبت شد. کد عضویت را نگه دارید.', data.member_code);
    });
  }

  function submitDonation(form) {
    var amountChoice = field(form, 'co_amount');
    var amount = number(amountChoice === 'other' ? field(form, 'co_amount_other') : amountChoice);
    var causes = checkedValues(form, 'co_cause[]');
    var errors = {};
    if (amount < 10000 || amount > 500000000) errors.co_amount = 'مبلغ باید بین ۱۰ هزار تا ۵۰۰ میلیون تومان باشد.';
    if (!causes.length) errors['co_cause[]'] = 'حداقل یک حوزه حمایت را انتخاب کنید.';
    if (field(form, 'co_mobile') && !validMobile(field(form, 'co_mobile'))) errors.co_mobile = 'شماره موبایل معتبر وارد کنید.';
    if (Object.keys(errors).length) {
      showErrors(form, errors);
      return Promise.resolve();
    }

    var payload = {
      amount: amount,
      causes: causes.join(','),
      donor_name: field(form, 'co_name'),
      mobile: digits(field(form, 'co_mobile')).replace(/[\s-]/g, '')
    };
    return api('/api/donations/intents', { method: 'POST', body: JSON.stringify(payload) }).then(function (data) {
      showResult(form, 'درخواست حمایت شما ثبت شد', 'این ثبت، پرداخت اینترنتی نیست و هنوز هیچ مبلغی جابه‌جا نشده است. برای پرداخت واقعی باید درگاه رسمی به سامانه متصل شود.', data.tracking_code);
    });
  }

  function submitCommitment(form, plan) {
    var isMonthly = plan === 'monthly';
    var name = field(form, isMonthly ? 'm_name' : 'g_name');
    var mobile = field(form, isMonthly ? 'm_mobile' : 'g_mobile');
    var location = field(form, isMonthly ? 'm_place' : 'g_place');
    var errors = {};
    if (name.length < 2) errors[isMonthly ? 'm_name' : 'g_name'] = 'نام و نام خانوادگی را وارد کنید.';
    if (!validMobile(mobile)) errors[isMonthly ? 'm_mobile' : 'g_mobile'] = 'شماره موبایل معتبر وارد کنید.';
    if (location.length < 2) errors[isMonthly ? 'm_place' : 'g_place'] = 'محل سکونت را وارد کنید.';

    var payload = {
      plan: plan,
      name: name,
      mobile: digits(mobile).replace(/[\s-]/g, ''),
      location: location
    };

    if (isMonthly) {
      var amountChoice = field(form, 'm_amount');
      payload.amount = number(amountChoice === 'other' ? field(form, 'm_amount_other') : amountChoice);
      if (payload.amount < 10000 || payload.amount > 500000000) {
        errors.m_amount = 'مبلغ ماهانه باید بین ۱۰ هزار تا ۵۰۰ میلیون تومان باشد.';
      }
    } else {
      var causes = checkedValues(form, 'g_needs[]');
      var ages = checkedValues(form, 'g_ages[]');
      payload.causes = causes.join(',');
      payload.gender = field(form, 'g_gender');
      payload.age_groups = ages.join(',');
      payload.beneficiary_count = number(field(form, 'g_count'));
      if (!causes.length) errors['g_needs[]'] = 'حداقل یک حوزه را انتخاب کنید.';
      if (!payload.gender) errors.g_gender = 'جنسیت را انتخاب کنید.';
      if (!ages.length) errors['g_ages[]'] = 'حداقل یک رده سنی را انتخاب کنید.';
      if (payload.beneficiary_count < 1 || payload.beneficiary_count > 100) errors.g_count = 'تعداد باید بین ۱ تا ۱۰۰ باشد.';
    }

    if (Object.keys(errors).length) {
      showErrors(form, errors);
      return Promise.resolve();
    }
    return api('/api/support-commitments', { method: 'POST', body: JSON.stringify(payload) }).then(function (data) {
      showResult(form, 'درخواست همراهی شما ثبت شد', 'همکاران مؤسسه برای هماهنگی و توضیحات بیشتر با شما تماس خواهند گرفت. این ثبت به معنی پرداخت وجه نیست.', data.tracking_code);
    });
  }

  function submitContact(form) {
    var errors = {};
    var name = field(form, 'co_name');
    var subject = field(form, 'co_subject');
    var message = field(form, 'co_message');
    var mobile = field(form, 'co_mobile');
    var email = field(form, 'co_email');
    if (name.length < 2) errors.co_name = 'نام خود را وارد کنید.';
    if (subject.length < 2) errors.co_subject = 'موضوع پیام را وارد کنید.';
    if (message.length < 5) errors.co_message = 'متن پیام باید حداقل ۵ نویسه باشد.';
    if (mobile && !validMobile(mobile)) errors.co_mobile = 'شماره موبایل معتبر وارد کنید.';
    if (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) errors.co_email = 'نشانی ایمیل معتبر وارد کنید.';
    if (Object.keys(errors).length) {
      showErrors(form, errors);
      return Promise.resolve();
    }
    var payload = {
      name: name,
      mobile: digits(mobile).replace(/[\\s-]/g, ''),
      email: email,
      subject: subject,
      message: message
    };
    return api('/api/contact', { method: 'POST', body: JSON.stringify(payload) }).then(function () {
      showResult(form, 'پیام شما ارسال شد', 'پیام شما با موفقیت ثبت شد. از اینکه با مؤسسه چتر امید در ارتباط هستید سپاسگزاریم.');
    });
  }

  function submitTrack(form) {
    var errors = {};
    var trackingCode = field(form, 'co_code').toUpperCase();
    var mobile = field(form, 'co_mobile');
    if (!trackingCode) errors.co_code = 'کد رهگیری را وارد کنید.';
    if (!validMobile(mobile)) errors.co_mobile = 'شماره موبایل معتبر وارد کنید.';
    if (Object.keys(errors).length) {
      showErrors(form, errors);
      return Promise.resolve();
    }

    return api('/api/cases/track/' + encodeURIComponent(trackingCode) + '?mobile=' + encodeURIComponent(digits(mobile).replace(/[\s-]/g, ''))).then(function (data) {
      var status = document.createElement('p');
      status.textContent = 'وضعیت پرونده: ' + (STATUS[data.status] || data.status);
      showResult(form, 'وضعیت پرونده', 'کد رهگیری: ' + data.tracking_code, '', status);
    });
  }

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || !form.matches || !form.matches('form.co-form')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    clearErrors(form);

    if (field(form, 'co_website')) {
      showResult(form, 'درخواست دریافت نشد', 'امکان ثبت درخواست وجود ندارد. لطفاً دوباره تلاش کنید.');
      return;
    }

    var kind = field(form, 'co_form');
    var action;
    if (kind === 'case') action = submitCase(form);
    else if (kind === 'supporter') action = submitSupporter(form);
    else if (kind === 'donate') action = submitDonation(form);
    else if (kind === 'monthly' || kind === 'golden') action = submitCommitment(form, kind);
    else if (kind === 'track') action = submitTrack(form);
    else if (kind === 'contact') action = submitContact(form);
    else return;

    setBusy(form, true);
    Promise.resolve(action).catch(function (error) {
      showErrors(form, { _form: error.message || 'خطایی رخ داد. دوباره تلاش کنید.' });
      var alert = form.querySelector('.co-alert');
      if (alert) alert.textContent = error.message || 'خطایی رخ داد. دوباره تلاش کنید.';
    }).finally(function () {
      if (!form.hidden) setBusy(form, false);
    });
  }, true);

  // A quick-support link only pre-fills the form. It never creates a request automatically.
  var query = new URLSearchParams(window.location.search);
  var donationForm = document.querySelector('.body form.co-form [name="co_form"][value="donate"]');
  if (donationForm) {
    var form = donationForm.form;
    var selectedCauses = (query.get('cause') || '').split(',').filter(function (cause) { return CAUSES[cause]; });
    if (selectedCauses.length) {
      form.querySelectorAll('[name="co_cause[]"]').forEach(function (item) {
        item.checked = selectedCauses.indexOf(item.value) >= 0;
      });
    }
    var requestedAmount = number(query.get('pay'));
    if (requestedAmount) {
      var amountRadio = form.querySelector('[name="co_amount"][value="' + requestedAmount + '"]');
      if (amountRadio) amountRadio.checked = true;
      else {
        var otherRadio = form.querySelector('[name="co_amount"][value="other"]');
        if (otherRadio) otherRadio.checked = true;
        var otherInput = form.querySelector('[name="co_amount_other"]');
        if (otherInput) otherInput.value = String(requestedAmount);
      }
    }
    var requestedPlan = query.get('plan');
    if (requestedAmount || selectedCauses.length) requestedPlan = 'once';
    if (/^(once|monthly|golden)$/.test(requestedPlan || '')) {
      var planButton = document.querySelector('[data-plan="' + requestedPlan + '"]');
      if (planButton && planButton.getAttribute('aria-expanded') !== 'true') planButton.click();
    }
  }
})();
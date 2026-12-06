function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * PropField со связями параметров
 */

import React from 'react';
import PropTypes from 'prop-types';
import PropField from 'metadata-react/DataField/PropField';
export default function LinkedProp({
  _obj,
  _fld = 'value',
  param,
  fields,
  cnstr,
  inset,
  ...other
}) {
  if (!param) {
    param = _obj.param;
  }

  // вычисляемые скрываем всегда
  let hide = !param.show_calculated && param.is_calculated;

  // признак короткого списка
  const {
    types
  } = param.type;
  let oselect = types.length === 1 && ['cat.property_values', 'cat.characteristics'].includes(types[0]);
  const _meta = $p.utils._clone(fields[_fld]);
  _meta.synonym = param.caption || param.name;

  // учтём дискретный ряд - он приоритетнее связей параметров
  const drow = inset?.product_params?.find({
    param
  });
  if (drow) {
    if (!hide) {
      hide = drow.hide || _obj.hide;
    }
  }
  if (drow?.list) {
    try {
      _meta.list = JSON.parse(drow.list);
      if (_meta.list.length && types.length === 1) {
        const mgr = $p.md.mgr_by_class_name(types[0]);
        if (mgr) {
          _meta.list = _meta.list.map(v => mgr.get(v));
        }
      }
      oselect = true;
    } catch (e) {
      delete _meta.list;
    }
    if (!hide) {
      const lnk_props = {
        obj: _obj
      };
      if (cnstr !== undefined) {
        lnk_props.grid = {
          selection: {
            cnstr,
            inset
          }
        };
      }
      const links = param.params_links(lnk_props);
      if (links.length) {
        hide = links.some(link => link.hide);
      }
    }
  } else {
    delete _meta.list;

    // если нет умолчаний во вставке, используем связи
    const lnk_props = {
      obj: _obj
    };
    if (cnstr !== undefined) {
      lnk_props.grid = {
        selection: {
          cnstr,
          inset
        }
      };
    }
    const links = param.params_links(lnk_props);
    // если для параметра есть связи - сокрытие по связям
    if (!hide) {
      if (links.length) {
        hide = links.some(link => link.hide);
      } else {
        hide = _obj.hide;
      }
    }
    // дополним метаданные отбором
    if (links.length) {
      const values = [];
      param.linked_values(links, null, values);
      if (values.length) {
        if (values.length < 50) {
          oselect = true;
        }
        if (!_meta.choice_params) {
          _meta.choice_params = [];
        }
        // дополняем отбор
        _meta.choice_params.push({
          name: 'ref',
          path: {
            in: values.map(v => v.value)
          }
        });
      }
    }
  }
  if (typeof _obj.hide === 'boolean' && _obj.hide !== hide) {
    _obj.hide = hide;
  }
  return hide ? null : /*#__PURE__*/React.createElement(PropField, _extends({
    _obj: _obj,
    _fld: _fld,
    _meta: _meta,
    ctrl_type: oselect ? 'oselect' : void 0
  }, other));
}